import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

// ldrs registra un elemento web que jsdom no necesita para probar la app
jest.mock('./BouncyLoader', () => () => null);

const TAREA = { id: 1, title: 'Estudiar Docker', completed: false, created_at: '2026-01-10T12:00:00' };

const json = (data, ok = true, status = 200) =>
  Promise.resolve({ ok, status, json: () => Promise.resolve(data) });

beforeEach(() => {
  global.fetch = jest.fn(() => json([TAREA]));
});

test('muestra las tareas y marca la pestaña activa', async () => {
  render(<App />);
  expect(await screen.findByText('Estudiar Docker')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lista de Tareas' })).toHaveAttribute('aria-current', 'true');

  fireEvent.click(screen.getByRole('button', { name: 'Arquitectura Docker' }));
  expect(screen.getByRole('button', { name: 'Arquitectura Docker' })).toHaveClass('active');
  expect(screen.getByRole('button', { name: 'Lista de Tareas' })).not.toHaveClass('active');
});

test('agrega una tarea', async () => {
  render(<App />);
  await screen.findByText('Estudiar Docker');

  fetch.mockImplementationOnce(() => json({ ...TAREA, id: 2, title: 'Rendir el final' }));
  fireEvent.change(screen.getByLabelText('Nueva tarea'), { target: { value: 'Rendir el final' } });
  fireEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }));

  expect(await screen.findByLabelText('Marcar como completada: Rendir el final')).toBeInTheDocument();
});

test('los errores del reporte se ven en la página', async () => {
  render(<App />);
  await screen.findByText('Estudiar Docker');
  fireEvent.click(screen.getByRole('button', { name: 'Notificaciones' }));

  const enviar = screen.getByRole('button', { name: 'Enviar reporte por correo' });
  fireEvent.click(enviar);
  expect(screen.getByText(/Ingresá un correo válido/)).toBeInTheDocument();

  fetch.mockImplementationOnce(() => json({ detail: 'SMTP sin configurar' }, false, 500));
  fireEvent.change(screen.getByLabelText(/Correo electrónico/), { target: { value: 'ana@correo.com' } });
  fireEvent.click(enviar);
  expect(await screen.findByText(/SMTP sin configurar/)).toBeInTheDocument();
});
