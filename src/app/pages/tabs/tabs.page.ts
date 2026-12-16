import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { locate, map, navigate, radioButtonOn, phonePortrait } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="ubicacion"><ion-icon name="locate"></ion-icon><ion-label>Ubicación</ion-label></ion-tab-button>
        <ion-tab-button tab="mapa"><ion-icon name="map"></ion-icon><ion-label>Mapa</ion-label></ion-tab-button>
        <ion-tab-button tab="rastreo"><ion-icon name="navigate"></ion-icon><ion-label>Rastreo</ion-label></ion-tab-button>
        <ion-tab-button tab="geocerca"><ion-icon name="radio-button-on"></ion-icon><ion-label>Geocerca</ion-label></ion-tab-button>
        <ion-tab-button tab="sensores"><ion-icon name="phone-portrait"></ion-icon><ion-label>Sensores</ion-label></ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ locate, map, navigate, radioButtonOn, phonePortrait });
  }
}
