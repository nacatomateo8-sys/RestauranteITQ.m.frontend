import { Routes } from '@angular/router';
import { CartaP } from './carta-p/carta-p';
import { Inicio } from './inicio';
import { Pedido } from './pedido/pedido';
import { Login } from './paginas/login/login';
import { Registro } from './paginas/registro/registro';
import { PlatoForm } from './pages/plato-form/plato-form';
import { PlatoLista } from './pages/plato-lista/plato-lista';
import { Reporte } from './reporte/reporte';
import { authGuard } from './auth.guard';
import { rolGuard } from './rolguard';
import { Panel } from './paginas/panel/panel';
import { Mesero } from './paginas/mesero/mesero';
import { Cocina } from './paginas/cocina/cocina';
import { SinPermiso } from './paginas/sin-permiso/sin-permiso';
import { QrMesas } from './paginas/qr-mesas/qr-mesas';

// Rutas solo para el administrador
const soloAdmin = { canActivate: [authGuard, rolGuard], data: { roles: ['Administrador'] } };

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'carta', component: CartaP },
  { path: 'pedido', component: Pedido },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'panel', component: Panel, canActivate: [authGuard, rolGuard], data: { roles: ['Administrador'] } },
  { path: 'mesero', component: Mesero, canActivate: [authGuard, rolGuard], data: { roles: ['Mesero'] } },
  { path: 'cocina', component: Cocina, canActivate: [authGuard, rolGuard], data: { roles: ['Cocina'] } },
  { path: 'sin-permiso', component: SinPermiso, canActivate: [authGuard] },
  { path: 'admin/platos', component: PlatoLista, ...soloAdmin },
  { path: 'admin/platos/nuevo', component: PlatoForm, ...soloAdmin },
  { path: 'admin/platos/:id', component: PlatoForm, ...soloAdmin },
  { path: 'admin/qr-mesas', component: QrMesas, ...soloAdmin },
  { path: 'reporte', component: Reporte, ...soloAdmin },
    { path: 'carta', component: CartaP },
  { path: 'menu', component: CartaP },   // el QR abre /menu?mesa=5
  { path: '**', redirectTo: '' },
];