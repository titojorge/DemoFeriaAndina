import type { CookieOptions, Response } from 'express';
import { obtenerDuracionSesionSegundos } from '../servicios/sesion.servicio.js';

export const NOMBRE_COOKIE_SESION = 'sesion';

export function obtenerOpcionesCookieSesion(entorno: string): CookieOptions {
  const esProduccion = entorno === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: esProduccion,
    path: '/',
    maxAge: obtenerDuracionSesionSegundos() * 1000,
  };
}

export function establecerCookieSesion(res: Response, token: string, entorno: string): void {
  res.cookie(NOMBRE_COOKIE_SESION, token, obtenerOpcionesCookieSesion(entorno));
}

export function cerrarCookieSesion(res: Response, entorno: string): void {
  const opciones = obtenerOpcionesCookieSesion(entorno);
  res.clearCookie(NOMBRE_COOKIE_SESION, {
    httpOnly: opciones.httpOnly,
    sameSite: opciones.sameSite,
    secure: opciones.secure,
    path: opciones.path,
  });
}
