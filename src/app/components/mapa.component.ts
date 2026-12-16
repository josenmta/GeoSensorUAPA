import { AfterViewInit, Component, ElementRef, OnDestroy, effect, input, output, signal, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Punto } from '../utils/haversine';

@Component({
  selector: 'app-mapa',
  template: '<div #lienzo class="lienzo"></div>',
  styles: `
    :host { display: block; height: 100%; min-height: 260px; }
    .lienzo { height: 100%; width: 100%; }
  `,
})
export class MapaComponent implements AfterViewInit, OnDestroy {
  readonly posicion = input<(Punto & { precision: number }) | null>(null);
  readonly ruta = input<Punto[]>([]);
  readonly centro = input<Punto | null>(null);
  readonly radio = input(100);
  readonly prueba = input<Punto | null>(null);
  readonly tocar = output<Punto>();

  private lienzo = viewChild.required<ElementRef<HTMLDivElement>>('lienzo');
  private listo = signal(false);
  private mapa?: L.Map;
  private capas = L.layerGroup();
  private observador?: ResizeObserver;
  private encuadrado = false;

  constructor() {
    effect(() => this.dibujar());
  }

  ngAfterViewInit(): void {
    const el = this.lienzo().nativeElement;
    // Vista inicial: República Dominicana, hasta recibir la posición real.
    this.mapa = L.map(el).setView([18.9, -70.3], 8);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
      referrerPolicy: 'strict-origin-when-cross-origin',
    }).addTo(this.mapa);
    this.capas.addTo(this.mapa);
    this.mapa.on('click', (e: L.LeafletMouseEvent) => this.tocar.emit({ lat: e.latlng.lat, lng: e.latlng.lng }));
    // Las pestañas ocultas miden 0 px: se recalcula al hacerse visibles.
    this.observador = new ResizeObserver(() => this.mapa?.invalidateSize());
    this.observador.observe(el);
    this.listo.set(true);
  }

  ngOnDestroy(): void {
    this.observador?.disconnect();
    this.mapa?.remove();
  }

  centrar(): void {
    const p = this.posicion();
    if (p) this.mapa?.setView([p.lat, p.lng], 17);
  }

  private dibujar(): void {
    const listo = this.listo();
    const p = this.posicion();
    const ruta = this.ruta();
    const centro = this.centro();
    const radio = this.radio();
    const prueba = this.prueba();
    if (!listo || !this.mapa) return;

    this.capas.clearLayers();
    if (centro) {
      L.circle([centro.lat, centro.lng], { radius: radio, color: '#2e7d32', fillOpacity: 0.12 }).addTo(this.capas);
      this.punto(centro, '#2e7d32', 'Centro de la geocerca');
    }
    if (ruta.length > 1) {
      L.polyline(ruta.map((r) => [r.lat, r.lng] as L.LatLngTuple), { color: '#d84315', weight: 4 }).addTo(this.capas);
    }
    if (prueba) this.punto(prueba, '#8e24aa', 'Punto de prueba');
    if (p) {
      L.circle([p.lat, p.lng], { radius: p.precision, weight: 1, color: '#1565c0', fillOpacity: 0.08 }).addTo(this.capas);
      this.punto(p, '#1565c0', 'Tu posición');
      if (!this.encuadrado) {
        this.encuadrado = true;
        this.mapa.setView([p.lat, p.lng], 17);
      } else if (!this.mapa.getBounds().contains([p.lat, p.lng])) {
        this.mapa.panTo([p.lat, p.lng]);
      }
    }
  }

  private punto(p: Punto, color: string, texto: string): void {
    L.circleMarker([p.lat, p.lng], { radius: 9, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 })
      .bindPopup(texto)
      .addTo(this.capas);
  }
}
