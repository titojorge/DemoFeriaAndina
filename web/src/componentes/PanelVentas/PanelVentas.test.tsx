import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { VentaProductoMes } from '../../features/ventas/tipos';
import { PanelVentas } from './PanelVentas';

vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="grafico-ventas" />,
}));

const VENTAS: VentaProductoMes[] = [
  {
    mes: '2026-12',
    productoId: 1,
    nombreProducto: 'Poncho de llama',
    cantidadVendida: 2,
    totalVendido: 90000,
  },
  {
    mes: '2026-12',
    productoId: 2,
    nombreProducto: 'Quinua orgánica 1 kg',
    cantidadVendida: 3,
    totalVendido: 19500,
  },
  {
    mes: '2026-10',
    productoId: 1,
    nombreProducto: 'Poncho de llama',
    cantidadVendida: 1,
    totalVendido: 45000,
  },
  {
    mes: '2025-11',
    productoId: 1,
    nombreProducto: 'Poncho de llama',
    cantidadVendida: 1,
    totalVendido: 40000,
  },
];

function renderizarPanel(ventas: VentaProductoMes[] = VENTAS) {
  return render(<PanelVentas ventas={ventas} cargando={false} mensajeError={null} />);
}

describe('PanelVentas (RF5)', () => {
  it('muestra indicador de carga, alerta de error y estado vacío', () => {
    const { rerender } = render(
      <PanelVentas ventas={[]} cargando mensajeError={null} />,
    );
    expect(screen.getByText('Cargando panel de ventas…')).toBeInTheDocument();

    rerender(
      <PanelVentas
        ventas={[]}
        cargando={false}
        mensajeError="No se pudo cargar el panel de ventas"
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar el panel de ventas');

    rerender(<PanelVentas ventas={[]} cargando={false} mensajeError={null} />);
    expect(screen.getByText('Todavía no registrás ventas.')).toBeInTheDocument();
    expect(screen.queryByTestId('grafico-ventas')).not.toBeInTheDocument();
  });

  it('muestra indicadores, gráfico de línea de tiempo y detalle por mes', () => {
    renderizarPanel();

    expect(screen.getByTestId('grafico-ventas')).toBeInTheDocument();
    expect(screen.getByText('Total vendido')).toBeInTheDocument();
    expect(screen.getByText('$194.500')).toBeInTheDocument();
    expect(screen.getByText('Unidades vendidas')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('Productos con ventas')).toBeInTheDocument();
    expect(screen.getByText('Meses con ventas')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Octubre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Noviembre 2025' })).toBeInTheDocument();
    expect(screen.getByText('Total del mes: $109.500')).toBeInTheDocument();
    expect(screen.getByText('Total del mes: $45.000')).toBeInTheDocument();
    expect(screen.getByText('Unidades: 2')).toBeInTheDocument();
    expect(screen.getByText('Subtotal: $90.000')).toBeInTheDocument();
    expect(screen.getByText('Unidades: 3')).toBeInTheDocument();
    expect(screen.getByText('Subtotal: $19.500')).toBeInTheDocument();
  });

  it('filtra por producto y recalcula los indicadores', async () => {
    const usuario = userEvent.setup();
    renderizarPanel();

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Producto' }), '2');

    expect(screen.getByText('$19.500')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Octubre 2026' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Noviembre 2025' })).not.toBeInTheDocument();

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Producto' }), '1');

    expect(screen.getByText('$175.000')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Octubre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Noviembre 2025' })).toBeInTheDocument();
  });

  it('filtra por año y por mes combinando ambos criterios', async () => {
    const usuario = userEvent.setup();
    renderizarPanel();

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Año' }), '2025');
    expect(screen.getByRole('heading', { name: 'Noviembre 2025' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Diciembre 2026' })).not.toBeInTheDocument();
    expect(screen.getByText('$40.000')).toBeInTheDocument();

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Mes' }), '12');

    expect(
      screen.getByText('No hay ventas para los filtros seleccionados.'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('grafico-ventas')).not.toBeInTheDocument();
  });

  it('permite limpiar los filtros y recuperar todas las ventas', async () => {
    const usuario = userEvent.setup();
    renderizarPanel();

    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Mes' }), '10');
    expect(screen.queryByRole('heading', { name: 'Diciembre 2026' })).not.toBeInTheDocument();

    const botonLimpiar = screen.getByRole('button', { name: 'Limpiar filtros' });
    await usuario.click(botonLimpiar);

    expect(screen.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Octubre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Noviembre 2025' })).toBeInTheDocument();
  });
});
