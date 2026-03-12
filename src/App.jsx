import React from 'react';
import { HashRouter } from 'react-router-dom';
import SimulatorShell from './SimulatorShell';
import './styles/theme.css';

export default function App() {
  return (
    <HashRouter>
      <SimulatorShell />
    </HashRouter>
  );
}
