import { Component, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonNote, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoErrorComponent } from '../../components/aviso-error.component';
import { GeoService } from '../../services/geo.service';

@Component({
  selector: 'app-ubicacion',
  imports: [DatePipe, DecimalPipe, AvisoErrorComponent, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote, IonButton, IonSpinner],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Mi ubicación</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <app-aviso-error />
      @if (geo.actual(); as p) {
        <ion-list>
          <ion-item><ion-label>Latitud</ion-label><ion-note slot="end">{{ p.lat | number: '1.6-6' }}°</ion-note></ion-item>
          <ion-item><ion-label>Longitud</ion-label><ion-note slot="end">{{ p.lng | number: '1.6-6' }}°</ion-note></ion-item>
          <ion-item><ion-label>Precisión</ion-label><ion-note slot="end">± {{ p.precision | number: '1.0-1' }} m</ion-note></ion-item>
          <ion-item><ion-label>Altitud</ion-label><ion-note slot="end">{{ p.altitud === null ? 'No disponible' : (p.altitud | number: '1.0-1') + ' m' }}</ion-note></ion-item>
          <ion-item><ion-label>Hora de lectura</ion-label><ion-note slot="end">{{ p.hora | date: 'mediumTime' }}</ion-note></ion-item>
        </ion-list>
      } @else if (!geo.error()) {
        <p class="ion-padding ion-text-center">Pulsa el botón para obtener tu ubicación actual.</p>
      }
      <div class="ion-padding">
        <ion-button expand="block" [disabled]="geo.cargando()" (click)="geo.obtenerUbicacion()">
          @if (geo.cargando()) { <ion-spinner></ion-spinner> } @else { Obtener ubicación }
        </ion-button>
      </div>
    </ion-content>
  `,
})
export class UbicacionPage {
  geo = inject(GeoService);
}
