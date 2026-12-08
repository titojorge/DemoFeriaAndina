import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginFormulario } from './LoginFormulario';

describe('LoginFormulario', () => {
  it('renderiza campos y envía credenciales', async () => {
    const usuario = userEvent.setup();
    const onEnviar = vi.fn();

    render(<LoginFormulario cargando={false} mensajeError={null} onEnviar={onEnviar} />);

    await usuario.type(screen.getByLabelText('Correo electrónico'), 'rosa@manosquebrada.demo');
    await usuario.type(screen.getByLabelText('Contraseña'), 'demo-cooperativa-1');
    await usuario.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(onEnviar).toHaveBeenCalledWith({
      email: 'rosa@manosquebrada.demo',
      clave: 'demo-cooperativa-1',
    });
  });

  it('muestra mensaje de error y deshabilita controles cuando está cargando', () => {
    render(<LoginFormulario cargando={true} mensajeError="Credenciales inválidas" onEnviar={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Credenciales inválidas');
    expect(screen.getByLabelText('Correo electrónico')).toBeDisabled();
    expect(screen.getByLabelText('Contraseña')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ingresando…' })).toBeDisabled();
  });
});
