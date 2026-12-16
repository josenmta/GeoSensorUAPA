import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { distanciaHaversine, Punto } from '../utils/haversine';
import { GeoService } from './geo.service';

@Injectable({ providedIn: 'root' })
export class GeocercaService {
  private geo = inject(GeoService);
  private toast = inject(ToastController);

  readonly centro = signal<Punto | null>(null);
  readonly radio = signal(100);
  readonly puntoPrueba = signal<Punto | null>(null);
  readonly eventos = signal<{ texto: string; hora: number }[]>([]);

  /** Distancia desde la posición real del teléfono hasta el centro. */
  readonly distancia = computed(() => this.medir(this.geo.actual()));
  readonly dentro = computed(() => {
    const d = this.distancia();
    return d === null ? null : d <= this.radio();
  });
  /** El margen de error del GPS cruza el borde: el resultado no es concluyente. */
  readonly enElBorde = computed(() => {
    const d = this.distancia();
    const pos = this.geo.actual();
    return d !== null && !!pos && Math.abs(d - this.radio()) < pos.precision;
  });
  readonly distanciaPrueba = computed(() => this.medir(this.puntoPrueba()));

  private anterior: boolean | null = null;

  constructor() {
    effect(() => {
      const dentro = this.dentro();
      untracked(() => void this.notificar(dentro));
    });
  }

  fijarCentro(p: Punto): void {
    this.anterior = null;
    this.centro.set({ lat: p.lat, lng: p.lng });
    this.puntoPrueba.set(null);
  }

  private medir(p: Punto | null): number | null {
    const c = this.centro();
    return p && c ? distanciaHaversine(p, c) : null;
  }

  private async notificar(dentro: boolean | null): Promise<void> {
    if (dentro === null) return;
    const antes = this.anterior;
    this.anterior = dentro;
    if (antes === null || antes === dentro) return;

    const texto = dentro ? 'Entraste en la geocerca' : 'Saliste de la geocerca';
    this.eventos.update((e) => [{ texto, hora: Date.now() }, ...e].slice(0, 10));
    navigator.vibrate?.(300);
    const t = await this.toast.create({ message: texto, duration: 2500, position: 'top', color: dentro ? 'success' : 'warning' });
    await t.present();
  }
}
