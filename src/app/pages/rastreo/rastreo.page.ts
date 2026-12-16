import { Component, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { IonBadge, IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoErrorComponent } from '../../components/aviso-error.component';
import { MapaComponent } from '../../components/mapa.component';
import { GeoService } from '../../services/geo.service';

@Component({
  selector: 'app-rastreo',
  imports: [DatePipe, DecimalPipe, AvisoErrorComponent, MapaComponent, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonList, IonItem, IonLabel, IonBadge],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Rastreo continuo</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <app-aviso-error />
      <app-mapa class="mapa" [posicion]="geo.actual()" [ruta]="geo.ruta()" />
      <div class="ion-padding">
        @if (geo.rastreando()) {
          <ion-button expand="block" color="danger" (click)="geo.detenerRastreo()">Detener rastreo</ion-button>
        } @else {
          <ion-button expand="block" (click)="geo.iniciarRastreo()">Iniciar rastreo</ion-button>
        }
        <p class="ion-text-center">
          <ion-badge [color]="geo.rastreando() ? 'success' : 'medium'">{{ geo.rastreando() ? 'RASTREANDO' : 'DETENIDO' }}</ion-badge>
          Lecturas: {{ geo.historial().length }} · Recorrido: {{ geo.distancia() | number: '1.0-0' }} m
        </p>
      </div>
      <ion-list>
        @for (l of geo.historial(); track $index) {
          <ion-item>
            <ion-label>
              <h3>{{ l.lat | number: '1.6-6' }}, {{ l.lng | number: '1.6-6' }}</h3>
              <p>{{ l.hora | date: 'mediumTime' }} · ± {{ l.precision | number: '1.0-0' }} m</p>
            </ion-label>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: '.mapa { height: 40vh; }',
})
export class RastreoPage {
  geo = inject(GeoService);
}
