import { afterEach, describe, expect, it } from 'vitest';
import { obtenerConfiguracionEntorno } from '../src/config/entorno.js';
import {
  esEnteroPositivo,
  esNumeroNoNegativo,
  esTextoNoVacio,
} from '../src/validaciones/comunes.validacion.js';

describe('Validaciones comunes y entorno', () => {
  const portOriginal = process.env.PORT;
  const jwtSecretoOriginal = process.env.JWT_SECRETO;

  afterEach(() => {
    if (portOriginal === undefined) {
      delete process.env.PORT;
    } else {
      process.env.PORT = portOriginal;
    }
    if (jwtSecretoOriginal === undefined) {
      delete process.env.JWT_SECRETO;
    } else {
      process.env.JWT_SECRETO = jwtSecretoOriginal;
    }
  });

  it.each([
    [1, true],
    [42, true],
    [0, false],
    [-1, false],
    [1.5, false],
    [Number.NaN, false],
    ['1', false],
    [null, false],
    [undefined, false],
  ])('esEnteroPositivo(%s) devuelve %s', (valor, esperado) => {
    expect(esEnteroPositivo(valor)).toBe(esperado);
  });

  it.each([
    [0, true],
    [0.5, true],
    [45000, true],
    [-0.01, false],
    [-1, false],
    [Number.NaN, false],
    [Number.POSITIVE_INFINITY, false],
    ['0', false],
  ])('esNumeroNoNegativo(%s) devuelve %s', (valor, esperado) => {
    expect(esNumeroNoNegativo(valor)).toBe(esperado);
  });

  it.each([
    ['Manos de la Quebrada', true],
    ['  a  ', true],
    ['', false],
    ['   ', false],
    [123, false],
    [null, false],
  ])('esTextoNoVacio(%s) devuelve %s', (valor, esperado) => {
    expect(esTextoNoVacio(valor)).toBe(esperado);
  });

  it('usa puerto 3000 por defecto cuando PORT no está definido', () => {
    delete process.env.PORT;
    process.env.JWT_SECRETO = 'secreto-de-prueba';
    const config = obtenerConfiguracionEntorno();
    expect(config.puerto).toBe(3000);
  });

  it.each([undefined, '', '   '])(
    'rechaza JWT_SECRETO ausente o vacío (%s)',
    (jwtSecreto) => {
      if (jwtSecreto === undefined) {
        delete process.env.JWT_SECRETO;
      } else {
        process.env.JWT_SECRETO = jwtSecreto;
      }

      expect(() => obtenerConfiguracionEntorno()).toThrow('JWT_SECRETO');
    },
  );

  it.each(['0', '-5', 'abc', '70000'])(
    'rechaza PORT inválido (%s)',
    (puertoInvalido) => {
      process.env.PORT = puertoInvalido;
      expect(() => obtenerConfiguracionEntorno()).toThrow('PORT');
    },
  );
});
