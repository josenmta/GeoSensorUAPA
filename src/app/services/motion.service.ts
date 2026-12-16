import { Injectable, signal } from '@angular/core';
import { PluginListenerHandle } from '@capacitor/core';
import { AccelListenerEvent, Motion } from '@capacitor/motion';

export interface Ejes {
  x: number;
  y: number;
  z: number;
}

const UMBRAL_SACUDIDA = 12; // m/s² sin contar la gravedad
const CERO: Ejes = { x: 0, y: 0, z: 0 };

@Injectable({ providedIn: 'root' })
export class MotionService {
  readonly activo = signal(false);
  readonly aceleracion = signal<Ejes>(CERO); // incluye la gravedad
  readonly giro = signal<Ejes>(CERO); // giroscopio, en °/s
  readonly sacudidas = signal(0);
  readonly error = signal<string | null>(null);

  private listener?: PluginListenerHandle;
  private espera?: ReturnType<typeof setTimeout>;
  private ultimaVista = 0;
  private ultimaSacudida = 0;
  private alSacudir?: () => void;

  async iniciar(alSacudir?: () => void): Promise<void> {
    if (this.activo()) return;
    this.error.set(null);
    this.activo.set(true);
    this.alSacudir = alSacudir;
    let recibido = false;
    try {
      await this.pedirPermiso();
      this.listener = await Motion.addListener('accel', (ev) => {
        if (ev.accelerationIncludingGravity?.x == null) return;
        recibido = true;
        this.procesar(ev);
      });
      this.espera = setTimeout(() => {
        if (!recibido) {
          this.error.set('Este dispositivo no está enviando datos del acelerómetro.');
          void this.detener();
        }
      }, 2000);
    } catch {
      this.error.set('No se pudo acceder a los sensores de movimiento.');
      this.activo.set(false);
    }
  }

  async detener(): Promise<void> {
    clearTimeout(this.espera);
    await this.listener?.remove();
    this.listener = undefined;
    this.activo.set(false);
  }

  /**
   * Algunos navegadores y iOS exigen pedir permiso tras un toque del usuario.
   * Si la respuesta no es "granted", la falta de datos a los 2 s muestra el aviso.
   */
  private async pedirPermiso(): Promise<void> {
    const dm = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } }).DeviceMotionEvent;
    try {
      await dm?.requestPermission?.();
    } catch {
      // Sin efecto: se intenta escuchar igualmente.
    }
  }

  private procesar(ev: AccelListenerEvent): void {
    const ahora = Date.now();
    const a = ev.acceleration;
    const fuerza = Math.hypot(a?.x ?? 0, a?.y ?? 0, a?.z ?? 0);
    if (fuerza > UMBRAL_SACUDIDA && ahora - this.ultimaSacudida > 1500) {
      this.ultimaSacudida = ahora;
      this.sacudidas.update((n) => n + 1);
      this.alSacudir?.();
    }
    if (ahora - this.ultimaVista < 100) return; // refrescar la pantalla a 10 Hz
    this.ultimaVista = ahora;
    const g = ev.accelerationIncludingGravity;
    const r = ev.rotationRate;
    this.aceleracion.set({ x: g.x, y: g.y, z: g.z });
    this.giro.set({ x: r?.beta ?? 0, y: r?.gamma ?? 0, z: r?.alpha ?? 0 });
  }
}
