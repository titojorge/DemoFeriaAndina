import { describe, expect, it } from 'vitest';
import { ErrorHttp } from '../src/middlewares/manejadorErrores.js';
import {
  validarFiltroCooperativaQuery,
  validarIdProductoParam,
  validarProductoEntrada,
} from '../src/validaciones/productos.validacion.js';

describe('Validaciones de productos (RF2 · casos límite)', () => {
  describe('validarIdProductoParam', () => {
    it('acepta enteros positivos válidos en string', () => {
      expect(validarIdProductoParam('1')).toBe(1);
      expect(validarIdProductoParam('42')).toBe(42);
    });

    it.each(['0', '-1', '1.5', 'abc', '1e2', ' 1 ', '', undefined, '9007199254740992'])(
      'rechaza con 400 el id inválido %o',
      (valor) => {
        expect(() => validarIdProductoParam(valor)).toThrow(ErrorHttp);
        try {
          validarIdProductoParam(valor);
        } catch (error) {
          expect((error as ErrorHttp).status).toBe(400);
        }
      },
    );
  });

  describe('validarFiltroCooperativaQuery', () => {
    it('devuelve undefined cuando no se envía el filtro', () => {
      expect(validarFiltroCooperativaQuery(undefined)).toBeUndefined();
    });

    it('acepta un entero positivo válido', () => {
      expect(validarFiltroCooperativaQuery('2')).toBe(2);
    });

    it.each(['0', '-3', '1.2', 'dos', '', ['1', '2']])(
      'rechaza con 400 el filtro inválido %o',
      (valor) => {
        expect(() => validarFiltroCooperativaQuery(valor)).toThrow(ErrorHttp);
      },
    );
  });

  describe('validarProductoEntrada', () => {
    it('acepta valores límite válidos (precio 0, stock 0, recorte de espacios y longitud máxima)', () => {
      const nombreMaximo = 'A'.repeat(120);
      const categoriaMaxima = 'B'.repeat(60);

      const resultado = validarProductoEntrada({
        nombre: `  ${nombreMaximo}  `,
        categoria: ` ${categoriaMaxima} `,
        precio: 0,
        stock: 0,
      });

      expect(resultado).toEqual({
        nombre: nombreMaximo,
        categoria: categoriaMaxima,
        precio: 0,
        stock: 0,
      });
    });

    it.each([
      null,
      [],
      'texto',
      {},
      { nombre: '   ', categoria: 'textil', precio: 100, stock: 1 },
      { nombre: 'A'.repeat(121), categoria: 'textil', precio: 100, stock: 1 },
      { nombre: 'Poncho', categoria: '', precio: 100, stock: 1 },
      { nombre: 'Poncho', categoria: 'B'.repeat(61), precio: 100, stock: 1 },
      { nombre: 'Poncho', categoria: 'textil', precio: -0.01, stock: 1 },
      { nombre: 'Poncho', categoria: 'textil', precio: Number.NaN, stock: 1 },
      { nombre: 'Poncho', categoria: 'textil', precio: Number.POSITIVE_INFINITY, stock: 1 },
      { nombre: 'Poncho', categoria: 'textil', precio: '100', stock: 1 },
      { nombre: 'Poncho', categoria: 'textil', precio: 100, stock: -1 },
      { nombre: 'Poncho', categoria: 'textil', precio: 100, stock: 1.5 },
      { nombre: 'Poncho', categoria: 'textil', precio: 100, stock: '5' },
      { nombre: 'Poncho', categoria: 'textil', precio: 100, stock: 5, cooperativaId: 2 },
      { nombre: 'Poncho', categoria: 'textil', precio: 100, stock: 5, id: 99 },
      { nombre: 'Poncho', categoria: 'textil', precio: 100, stock: 5, activo: false },
    ])('rechaza con 400 el cuerpo inválido %o', (cuerpo) => {
      expect(() => validarProductoEntrada(cuerpo)).toThrow(ErrorHttp);
      try {
        validarProductoEntrada(cuerpo);
      } catch (error) {
        expect((error as ErrorHttp).status).toBe(400);
      }
    });
  });
});
