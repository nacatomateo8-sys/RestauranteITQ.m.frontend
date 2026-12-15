// src/app/models/auth.ts

export interface Usuario {

  id: number;

  nombre: string;

  correo: string;

  rol: string;

}

 

export interface LoginRespuesta {

  token: string;

  expira: string;

  usuario: Usuario;

}