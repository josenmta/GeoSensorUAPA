import { Component, inject } from '@angular/core';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular';
import { GeoService } from '../services/geo.service';

@Component({
  selector: 'app-aviso-error',
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton],
  template: `
    @if (geo.error(); as e) {
      <ion-card color="danger" role="alert">
        <ion-card-header><ion-card-title>{{ e.titulo }}</ion-card-title></ion-card-header>
        <ion-card-content>
          <p>{{ e.mensaje }}</p>
          <ion-button fill="outline" color="light" (click)="geo.obtenerUbicacion()">Reintentar</ion-button>
        </ion-card-content>
      </ion-card>
    }
    @if (geo.aproximada()) {
      <ion-card color="warning">
        <ion-card-content>Solo se concedió ubicación aproximada. Activa "Ubicación precisa" en los permisos de la app.</ion-card-content>
      </ion-card>
    }
  `,
})
export class AvisoErrorComponent {
  geo = inject(GeoService);
}
