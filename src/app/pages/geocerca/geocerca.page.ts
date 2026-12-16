import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import {
  IonButton, IonCard, IonCardContent, IonContent, IonHeader, IonItem, IonLabel, IonList, IonRange,
  IonSegment, IonSegmentButton, IonTitle, IonToolbar,
} from '@ionic/angular';
import { AvisoErrorComponent } from '../../components/aviso-error.component';
import { MapaComponent } from '../../components/mapa.component';
import { GeoService } from '../../services/geo.service';
import { GeocercaService } from '../../services/geocerca.service';
import { Punto } from '../../utils/haversine';

@Component({
  selector: 'app-geocerca',
  imports: [
    DatePipe, DecimalPipe, AvisoErrorComponent, MapaComponent, IonHeader, IonToolbar, IonTitle, IonContent,
    IonButton, IonRange, IonSegment, IonSegmentButton, IonLabel, IonCard, IonCardContent, IonList, IonItem,
  ],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Geocerca</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <app-aviso-error />
      <ion-segment [value]="modo()" (ionChange)="modo.set($any($event.detail.value))">
        <ion-segment-button value="prueba"><ion-label>Punto de prueba</ion-label></ion-segment-button>
        <ion-segment-button value="centro"><ion-label>Mover centro</ion-label></ion-segment-button>
      </ion-segment>
      <p class="ion-text-center">Elige una opción y toca el mapa.</p>
      <app-mapa class="mapa" [posicion]="geo.actual()" [centro]="cerca.centro()" [radio]="cerca.radio()"
                [prueba]="cerca.puntoPrueba()" (tocar)="alTocar($event)" />
      <div class="ion-padding">
        <ion-button expand="block" [disabled]="geo.cargando()" (click)="usarMiUbicacion()">Usar mi ubicación como centro</ion-button>
        <ion-button expand="block" fill="outline" (click)="geo.rastreando() ? geo.detenerRastreo() : geo.iniciarRastreo()">
          {{ geo.rastreando() ? 'Detener vigilancia' : 'Vigilar entrada y salida' }}
        </ion-button>
        <ion-range aria-label="Radio" [min]="20" [max]="1000" [step]="10" [value]="cerca.radio()" [pin]="true"
                   (ionInput)="cerca.radio.set($any($event.detail.value))">
          <ion-label slot="start">Radio: {{ cerca.radio() }} m</ion-label>
        </ion-range>
      </div>

      @if (cerca.dentro() !== null) {
        <ion-card [color]="cerca.dentro() ? 'success' : 'warning'">
          <ion-card-content>
            <strong>Tu teléfono está {{ cerca.dentro() ? 'DENTRO' : 'FUERA' }} de la geocerca</strong>
            <p>Distancia al centro (Haversine): {{ cerca.distancia() | number: '1.0-1' }} m</p>
            @if (cerca.enElBorde()) { <p>Cerca del borde: el margen del GPS puede cambiar el resultado.</p> }
          </ion-card-content>
        </ion-card>
      } @else {
        <p class="ion-padding ion-text-center">Define un centro para comenzar.</p>
      }
      @if (cerca.distanciaPrueba(); as d) {
        <ion-card>
          <ion-card-content>
            Punto de prueba: <strong>{{ d <= cerca.radio() ? 'DENTRO' : 'FUERA' }}</strong> ({{ d | number: '1.0-1' }} m del centro)
          </ion-card-content>
        </ion-card>
      }
      <ion-list>
        @for (e of cerca.eventos(); track $index) {
          <ion-item><ion-label>{{ e.texto }} · {{ e.hora | date: 'mediumTime' }}</ion-label></ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: '.mapa { height: 40vh; }',
})
export class GeocercaPage {
  geo = inject(GeoService);
  cerca = inject(GeocercaService);
  modo = signal<'prueba' | 'centro'>('prueba');

  alTocar(p: Punto): void {
    if (this.modo() === 'centro' || !this.cerca.centro()) this.cerca.fijarCentro(p);
    else this.cerca.puntoPrueba.set(p);
  }

  async usarMiUbicacion(): Promise<void> {
    // Con el rastreo activo ya hay una lectura reciente del GPS.
    if (!this.geo.rastreando()) await this.geo.obtenerUbicacion();
    const p = this.geo.actual();
    if (p && !this.geo.error()) this.cerca.fijarCentro(p);
  }
}
