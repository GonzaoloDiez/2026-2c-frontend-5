// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';
import { configure } from '@testing-library/react';

// react-router v7 usa TextEncoder, que el jsdom de Create React App no trae.
Object.assign(global, { TextEncoder, TextDecoder });

// Con Material UI, las búsquedas por rol (getByRole, findByRole) son lentas en jsdom:
// para cada elemento calcula los estilos, y MUI agrega mucho CSS.
// Por eso se dan más tiempo que los valores por defecto (1 s para findBy, 5 s por test).
configure({ asyncUtilTimeout: 5000 });
jest.setTimeout(30000);
