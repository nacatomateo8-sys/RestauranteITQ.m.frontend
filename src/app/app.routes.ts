import { Routes } from '@angular/router';
import { CartaP } from './carta-p/carta-p';
import { Inicio } from './inicio';
import { Pedido } from './pedido/pedido';
import { Login } from './paginas/login/login';
import { PlatoForm } from './pages/plato-form/plato-form';
import { PlatoLista } from './pages/plato-lista/plato-lista';
import { Reporte } from './reporte/reporte';
import { authGuard } from './auth.guard';
import { rolGuard } from './rolguard';
import { Panel } from './paginas/panel/panel';
import { Registro } from './paginas/registro/registro';
import { QrMesas } from './paginas/qr-mesas/qr-mesas';
import { Mesero } from './paginas/mesero/mesero';
import { Cuenta } from './paginas/cuenta/cuenta';
import { MiMesa } from './paginas/mi-mesa/mi-mesa';
import { Cocina } from './paginas/cocina/cocina';
import { SinPermiso } from './paginas/sin-permiso/sin-permiso';

// Rutas solo para el administrador
const soloAdmin = { canActivate: [authGuard, rolGuard], data: { roles: ['Administrador'] } };

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'carta', component: CartaP },
  { path: 'menu', component: CartaP }, // el QR abre /menu?mesa=5
  { path: 'pedido', component: Pedido },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'cuenta', component: Cuenta },
  { path: 'mi-mesa', component: MiMesa, canActivate: [authGuard] },
  { path: 'admin/qr', component: QrMesas, ...soloAdmin },
  { path: 'panel', component: Panel, canActivate: [authGuard, rolGuard], data: { roles: ['Administrador'] } },
  { path: 'mesero', component: Mesero, canActivate: [authGuard, rolGuard], data: { roles: ['Mesero'] } },
  { path: 'cocina', component: Cocina, canActivate: [authGuard, rolGuard], data: { roles: ['Cocina'] } },
  { path: 'sin-permiso', component: SinPermiso, canActivate: [authGuard] },
  { path: 'admin/platos', component: PlatoLista, ...soloAdmin },
  { path: 'admin/platos/nuevo', component: PlatoForm, ...soloAdmin },
  { path: 'admin/platos/:id', component: PlatoForm, ...soloAdmin },
  { path: 'reporte', component: Reporte, ...soloAdmin },
  { path: '**', redirectTo: '' },
];
