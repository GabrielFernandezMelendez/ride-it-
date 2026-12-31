import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { AlmacenPartida } from './aplicacion/puertos/almacen-partida';
import { Altavoz } from './aplicacion/puertos/altavoz';
import { TablaDelDia } from './aplicacion/puertos/tabla-del-dia';
import { rutas } from './app.routes';
import { AlmacenLocal } from './infraestructura/almacen/almacen-local';
import { TablaFirebase } from './infraestructura/firebase/tabla-firebase';
import { AltavozWeb } from './infraestructura/sonido/altavoz-web';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(rutas, withComponentInputBinding()),
    { provide: AlmacenPartida, useClass: AlmacenLocal },
    { provide: Altavoz, useClass: AltavozWeb },
    { provide: TablaDelDia, useClass: TablaFirebase },
  ],
};
