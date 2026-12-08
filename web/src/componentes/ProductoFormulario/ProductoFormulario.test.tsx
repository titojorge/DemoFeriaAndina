import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProductoFormulario } from './ProductoFormulario';

describe('ProductoFormulario (RF2 · validaciones y bordes)', () => {
  it('bloquea el envío y muestra alerta ante nombre vacío, precio negativo o stock decimal', async () => {
    const user = userEvent.setup();
    const onGuardar = vi.fn().mockResolvedValue(true);

    render(
      <ProductoFormulario
        productoEnEdicion={null}
        guardando={false}
        mensajeError={null}
        onGuardar={onGuardar}
        onCancelarEdicion={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(screen.getByRole('alert')).toHaveTextContent('El nombre del producto es obligatorio');
    expect(onGuardar).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Nombre'), 'Quinua');
    await user.type(screen.getByLabelText('Categoría'), 'alimentos');
    await user.type(screen.getByLabelText('Precio'), '-5');
    await user.type(screen.getByLabelText('Stock'), '2');
    await user.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'El precio debe ser un número mayor o igual a cero',
    );
    expect(onGuardar).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText('Precio'));
    await user.type(screen.getByLabelText('Precio'), '0');
    await user.clear(screen.getByLabelText('Stock'));
    await user.type(screen.getByLabelText('Stock'), '1.5');
    await user.click(screen.getByRole('button', { name: 'Crear producto' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'El stock debe ser un entero mayor o igual a cero',
    );
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('permite crear con valores límite precio=0 y stock=0 y limpia el formulario al guardar', async () => {
    const user = userEvent.setup();
    const onGuardar = vi.fn().mockResolvedValue(true);

    render(
      <ProductoFormulario
        productoEnEdicion={null}
        guardando={false}
        mensajeError={null}
        onGuardar={onGuardar}
        onCancelarEdicion={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Nombre'), '  Muestra  ');
    await user.type(screen.getByLabelText('Categoría'), '  textil  ');
    await user.type(screen.getByLabelText('Precio'), '0');
    await user.type(screen.getByLabelText('Stock'), '0');
    await user.click(screen.getByRole('button', { name: 'Crear producto' }));

    expect(onGuardar).toHaveBeenCalledWith({
      nombre: 'Muestra',
      categoria: 'textil',
      precio: 0,
      stock: 0,
    });
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
  });
});
