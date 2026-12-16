import { Component, inject, viewChild } from '@angular/core';
import { IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoErrorComponent } from '../../components/aviso-error.component';
import { MapaComponent } from '../../components/mapa.component';
import { GeoService } from '../../services/geo.service';

@Component({
  selector: 'app-mapa-page',
  imports: [AvisoErrorComponent, MapaComponent, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Mapa</ion-title>
        <ion-buttons slot="end"><ion-button (click)="ubicarme()">Mi posición</ion-button></ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content [scrollY]="false">
      <div class="columna">
        <app-aviso-error />
        <app-mapa class="resto" [posicion]="geo.actual()" />
      </div>
    </ion-content>
  `,
  styles: `
    .columna { height: 100%; display: flex; flex-direction: column; }
    .resto { flex: 1; min-height: 0; }
  `,
})
export class MapaPage {
  geo = inject(GeoService);
  private mapa = viewChild.required(MapaComponent);

  ionViewDidEnter(): void {
    if (!this.geo.actual()) void this.ubicarme();
  }

  async ubicarme(): Promise<void> {
    await this.geo.obtenerUbicacion();
    this.mapa().centrar();
  }
}
