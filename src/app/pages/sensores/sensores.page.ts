import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { GeoService } from '../../services/geo.service';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-sensores',
  imports: [DecimalPipe, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Sensores</ion-title></ion-toolbar></ion-header>
    <ion-content>
      @if (motion.error(); as e) {
        <ion-card color="danger"><ion-card-content>{{ e }}</ion-card-content></ion-card>
      }
      <ion-card>
        <ion-card-header><ion-card-title>Acelerómetro (m/s²)</ion-card-title></ion-card-header>
        <ion-card-content>
          <p>X: {{ motion.aceleracion().x | number: '1.2-2' }}</p>
          <p>Y: {{ motion.aceleracion().y | number: '1.2-2' }}</p>
          <p>Z: {{ motion.aceleracion().z | number: '1.2-2' }}</p>
        </ion-card-content>
      </ion-card>
      <ion-card>
        <ion-card-header><ion-card-title>Giroscopio (°/s)</ion-card-title></ion-card-header>
        <ion-card-content>
          <p>X: {{ motion.giro().x | number: '1.1-1' }}</p>
          <p>Y: {{ motion.giro().y | number: '1.1-1' }}</p>
          <p>Z: {{ motion.giro().z | number: '1.1-1' }}</p>
        </ion-card-content>
      </ion-card>
      <ion-card>
        <ion-card-content>
          <strong>Sacudidas detectadas: {{ motion.sacudidas() }}</strong>
          <p>Al agitar el teléfono se vuelve a leer la ubicación GPS.</p>
          @if (geo.actual(); as p) { <p>Última: {{ p.lat | number: '1.5-5' }}, {{ p.lng | number: '1.5-5' }}</p> }
          @if (geo.error(); as err) { <p>{{ err.titulo }}</p> }
        </ion-card-content>
      </ion-card>
      <div class="ion-padding">
        @if (motion.activo()) {
          <ion-button expand="block" color="danger" (click)="motion.detener()">Detener sensores</ion-button>
        } @else {
          <ion-button expand="block" (click)="iniciar()">Iniciar sensores</ion-button>
        }
      </div>
    </ion-content>
  `,
})
export class SensoresPage {
  geo = inject(GeoService);
  motion = inject(MotionService);

  iniciar(): void {
    void this.motion.iniciar(() => void this.geo.obtenerUbicacion());
  }

  ionViewWillLeave(): void {
    void this.motion.detener();
  }
}
