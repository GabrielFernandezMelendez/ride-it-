import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { AlmacenPartida } from './aplicacion/puertos/almacen-partida';
import { TablaDelDia } from './aplicacion/puertos/tabla-del-dia';
import { rutas } from './app.routes';
import { AlmacenLocal } from './infraestructura/almacen/almacen-local';
import { TablaFirebase } from './infraestructura/firebase/tabla-firebase';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(rutas, withComponentInputBinding()),
    { provide: AlmacenPartida, useClass: AlmacenLocal },
    { provide: TablaDelDia, useClass: TablaFirebase },
  ],
};
