import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, Position, PositionOptions } from '@capacitor/geolocation';
import { distanciaHaversine } from '../utils/haversine';

export interface Lectura {
  lat: number;
  lng: number;
  precision: number;
  velocidad: number | null;
  altitud: number | null;
  hora: number;
}

export type TipoError = 'denegado' | 'desactivado' | 'sin-senal' | 'desconocido';

export interface ErrorGeo {
  tipo: TipoError;
  titulo: string;
  mensaje: string;
}

const ERRORES: Record<TipoError, ErrorGeo> = {
  denegado: {
    tipo: 'denegado',
    titulo: 'Permiso de ubicación denegado',
    mensaje: 'Abre Ajustes > Aplicaciones > GeoSensor UAPA > Permisos > Ubicación, permite el acceso y vuelve a intentarlo.',
  },
  desactivado: {
    tipo: 'desactivado',
    titulo: 'GPS o ubicación desactivada',
    mensaje: 'Activa la Ubicación desde el panel rápido del teléfono y vuelve a intentarlo.',
  },
  'sin-senal': {
    tipo: 'sin-senal',
    titulo: 'Sin señal GPS',
    mensaje: 'No se obtuvo la posición a tiempo. Acércate a una ventana o sal al exterior.',
  },
  desconocido: {
    tipo: 'desconocido',
    titulo: 'No se pudo obtener la ubicación',
    mensaje: 'Comprueba el GPS y la conexión, y vuelve a intentarlo.',
  },
};

/** Segundos sin lecturas, durante el rastreo, antes de avisar. */
const LIMITE_SIN_LECTURAS_MS = 30_000;
/** Movimiento mínimo para sumar distancia recorrida (filtra el ruido del GPS). */
const MOVIMIENTO_MINIMO_M = 5;

@Injectable({ providedIn: 'root' })
export class GeoService {
  readonly actual = signal<Lectura | null>(null);
  readonly error = signal<ErrorGeo | null>(null);
  readonly cargando = signal(false);
  readonly rastreando = signal(false);
  readonly historial = signal<Lectura[]>([]);
  readonly ruta = signal<Lectura[]>([]);
  readonly distancia = signal(0);
  readonly aproximada = signal(false);

  private watchId: string | null = null;
  private iniciando = false;
  private vigilante?: ReturnType<typeof setInterval>;
  private ultimaRecibida = 0;

  async obtenerUbicacion(): Promise<void> {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set(null);
    try {
      await this.asegurarPermiso();
      const pos = await Geolocation.getCurrentPosition(this.opciones());
      this.registrar(pos);
    } catch (e) {
      this.manejarError(e);
    } finally {
      this.cargando.set(false);
    }
  }

  async iniciarRastreo(): Promise<void> {
    if (this.watchId !== null || this.iniciando) return;
    this.iniciando = true;
    this.error.set(null);
    try {
      await this.asegurarPermiso();
      this.historial.set([]);
      this.ruta.set([]);
      this.distancia.set(0);
      this.ultimaRecibida = Date.now();
      this.rastreando.set(true);
      this.watchId = await Geolocation.watchPosition(this.opciones(), (pos, err) => {
        if (err || !pos) {
          this.manejarError(err);
          return;
        }
        this.error.set(null);
        this.registrar(pos);
        this.agregarARuta();
      });
      this.vigilante = setInterval(() => void this.revisarSenal(), 5000);
    } catch (e) {
      this.rastreando.set(false);
      this.manejarError(e);
    } finally {
      this.iniciando = false;
    }
  }

  async detenerRastreo(): Promise<void> {
    clearInterval(this.vigilante);
    const id = this.watchId;
    this.watchId = null;
    this.rastreando.set(false);
    if (id !== null) await Geolocation.clearWatch({ id });
  }

  private opciones(): PositionOptions {
    return {
      enableHighAccuracy: !this.aproximada(),
      timeout: 15_000,
      maximumAge: 0,
      interval: 3000,
      minimumUpdateInterval: 2000,
    };
  }

  /** Comprueba y solicita el permiso. Lanza un error si no se puede usar la ubicación. */
  private async asegurarPermiso(): Promise<void> {
    // En el navegador no existe requestPermissions(): el propio navegador pregunta.
    if (!Capacitor.isNativePlatform()) return;

    // checkPermissions() lanza OS-PLUG-GLOC-0007 si la ubicación del sistema está apagada.
    let estado = await Geolocation.checkPermissions();
    if (estado.location !== 'granted' && estado.coarseLocation !== 'granted') {
      estado = await Geolocation.requestPermissions();
    }
    if (estado.location !== 'granted' && estado.coarseLocation !== 'granted') {
      throw { code: 'OS-PLUG-GLOC-0003' };
    }
    this.aproximada.set(estado.location !== 'granted');
  }

  private registrar(pos: Position): void {
    const c = pos.coords;
    const lectura: Lectura = {
      lat: c.latitude,
      lng: c.longitude,
      precision: c.accuracy,
      velocidad: c.speed,
      altitud: c.altitude,
      hora: pos.timestamp,
    };
    this.ultimaRecibida = Date.now();
    this.actual.set(lectura);
  }

  private agregarARuta(): void {
    const lectura = this.actual();
    if (!lectura) return;
    this.historial.update((h) => [lectura, ...h].slice(0, 50));

    const anterior = this.ruta().at(-1);
    if (!anterior) {
      this.ruta.set([lectura]);
      return;
    }
    const tramo = distanciaHaversine(anterior, lectura);
    if (tramo >= MOVIMIENTO_MINIMO_M && lectura.precision <= 50) {
      this.ruta.update((r) => [...r, lectura]);
      this.distancia.update((d) => d + tramo);
    }
  }

  private async revisarSenal(): Promise<void> {
    if (Date.now() - this.ultimaRecibida < LIMITE_SIN_LECTURAS_MS) return;
    try {
      if (Capacitor.isNativePlatform()) await Geolocation.checkPermissions();
      this.error.set(ERRORES['sin-senal']);
    } catch (e) {
      this.manejarError(e);
    }
  }

  private manejarError(e: unknown): void {
    const tipo = this.clasificar(e);
    this.error.set(ERRORES[tipo]);
    if (tipo === 'denegado' || tipo === 'desactivado') void this.detenerRastreo();
  }

  /** Traduce códigos del plugin (Android) y del navegador (1, 2, 3). */
  private clasificar(e: unknown): TipoError {
    const code = (e as { code?: string | number } | null)?.code;
    switch (code) {
      case 1:
      case 'OS-PLUG-GLOC-0003':
        return 'denegado';
      case 'OS-PLUG-GLOC-0007':
      case 'OS-PLUG-GLOC-0009':
      case 'OS-PLUG-GLOC-0016':
      case 'OS-PLUG-GLOC-0017':
        return 'desactivado';
      case 2:
      case 3:
      case 'OS-PLUG-GLOC-0002':
      case 'OS-PLUG-GLOC-0010':
        return 'sin-senal';
      default:
        return 'desconocido';
    }
  }
}
