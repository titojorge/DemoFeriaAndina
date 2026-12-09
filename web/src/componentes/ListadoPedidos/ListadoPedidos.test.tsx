import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Pedido } from '../../features/pedidos/tipos';
import { ListadoPedidos } from './ListadoPedidos';

const pedidosPrueba: Pedido[] = [
  {
    id: 1,
    cooperativaId: 1,
    compradorId: 3,
    estado: 'recibido',
    items: [
      {
        productoId: 1,
        nombreProducto: 'Poncho de llama',
        cantidad: 1,
        precioUnitario: 45000,
      },
    ],
    total: 45000,
    creadoEn: '2026-12-01T14:00:00.000Z',
    actualizadoEn: '2026-12-01T14:00:00.000Z',
  },
  {
    id: 2,
    cooperativaId: 1,
    compradorId: 3,
    estado: 'preparado',
    items: [
      {
        productoId: 2,
        nombreProducto: 'Quinua orgánica 1 kg',
        cantidad: 2,
        precioUnitario: 6500,
      },
    ],
    total: 13000,
    creadoEn: '2026-12-02T10:00:00.000Z',
    actualizadoEn: '2026-12-02T11:30:00.000Z',
  },
  {
    id: 3,
    cooperativaId: 1,
    compradorId: 3,
    estado: 'entregado',
    items: [
      {
        productoId: 2,
        nombreProducto: 'Quinua orgánica 1 kg',
        cantidad: 1,
        precioUnitario: 6500,
      },
    ],
    total: 6500,
    creadoEn: '2026-12-03T10:00:00.000Z',
    actualizadoEn: '2026-12-03T16:00:00.000Z',
  },
];

describe('ListadoPedidos · RF4', () => {
  it('muestra estado de carga, estado vacío y errores accesibles', () => {
    const { rerender } = render(
      <ListadoPedidos
        pedidos={[]}
        cargando
        actualizandoId={null}
        mensajeError={null}
        esCooperativa
        onCambiarEstado={vi.fn()}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Cargando pedidos...');

    rerender(
      <ListadoPedidos
        pedidos={[]}
        cargando={false}
        actualizandoId={null}
        mensajeError="Error al actualizar estado"
        esCooperativa
        onCambiarEstado={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Error al actualizar estado');
    expect(screen.getByText('No hay pedidos registrados.')).toBeInTheDocument();
  });

  it('para cooperativa habilita solo la siguiente transición válida y no muestra botón en entregado', async () => {
    const user = userEvent.setup();
    const onCambiarEstado = vi.fn();

    render(
      <ListadoPedidos
        pedidos={pedidosPrueba}
        cargando={false}
        actualizandoId={null}
        mensajeError={null}
        esCooperativa
        onCambiarEstado={onCambiarEstado}
      />,
    );

    const btnPreparado = screen.getByRole('button', {
      name: 'Marcar como preparado pedido 1',
    });
    const btnEntregado = screen.getByRole('button', {
      name: 'Marcar como entregado pedido 2',
    });

    expect(btnPreparado).toBeInTheDocument();
    expect(btnEntregado).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pedido 3/i })).not.toBeInTheDocument();

    await user.click(btnPreparado);
    expect(onCambiarEstado).toHaveBeenCalledWith(1, 'preparado');

    await user.click(btnEntregado);
    expect(onCambiarEstado).toHaveBeenCalledWith(2, 'entregado');
  });

  it('para comprador muestra los pedidos y estados en solo lectura sin botones de acción', () => {
    render(
      <ListadoPedidos
        pedidos={pedidosPrueba}
        cargando={false}
        actualizandoId={null}
        mensajeError={null}
        esCooperativa={false}
        onCambiarEstado={vi.fn()}
      />,
    );

    expect(screen.getByText('Pedido #1')).toBeInTheDocument();
    expect(screen.getByText('recibido')).toBeInTheDocument();
    expect(screen.getByText('preparado')).toBeInTheDocument();
    expect(screen.getByText('entregado')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
