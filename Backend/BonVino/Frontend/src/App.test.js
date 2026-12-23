import { fireEvent, render, screen, within } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios', () => ({ __esModule: true, default: { post: jest.fn() } }));

const VINO = {
  puesto: 1, nombre: 'Malbec', puntaje: 8.5, precio: 1000,
  bodega: 'Estate Winery', varietal: 'Variedad roja', region: 'Cuyo', pais: 'Argentina',
};

function completar(tipo, formato) {
  fireEvent.change(screen.getByLabelText('Fecha desde'), { target: { value: '2001-01-01' } });
  fireEvent.change(screen.getByLabelText('Fecha hasta'), { target: { value: '2023-12-31' } });
  fireEvent.change(screen.getByLabelText('Tipo de reseña'), { target: { value: tipo } });
  if (formato) fireEvent.change(screen.getByLabelText('Formato'), { target: { value: formato } });
}

beforeEach(() => axios.post.mockReset());

test('muestra el ranking en pantalla', async () => {
  axios.post.mockResolvedValue({ data: [VINO] });
  render(<App />);
  completar('premium');
  fireEvent.click(screen.getByRole('button', { name: 'Ver ranking' }));

  const fila = (await screen.findByRole('rowheader', { name: 'Malbec' })).closest('tr');
  expect(within(fila).getByText('8,5')).toBeInTheDocument();
  expect(within(fila).getByText('Estate Winery')).toBeInTheDocument();
});

test('"Amigos" envía el tipo que reconoce la API', async () => {
  axios.post.mockResolvedValue({ data: [] });
  render(<App />);
  completar('amigo');
  expect(screen.getByRole('option', { name: 'Amigos' }).selected).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Ver ranking' }));

  expect(await screen.findByText(/No hay reseñas de ese tipo/)).toBeInTheDocument();
  expect(axios.post.mock.calls[0][1]).toMatchObject({ tipoReseña: 'amigo', tipoVisualizacion: 'pantalla' });
});

test('avisa si no hay conexión con el servidor', async () => {
  axios.post.mockRejectedValue(new Error('Network Error'));
  render(<App />);
  completar('normal', 'pdf');
  fireEvent.click(screen.getByRole('button', { name: 'Descargar PDF' }));

  expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
});
