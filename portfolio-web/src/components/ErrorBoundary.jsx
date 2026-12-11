import { Component } from "react";
import Canyon404 from "./ui/404";

// En un sitio estático el "error 500" es una falla al dibujar la app: sin esto queda en blanco.
// Volver al inicio recarga la página, porque el estado roto no se recupera solo.
export default class ErrorBoundary extends Component {
  state = { fallo: false };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  volver = (e) => {
    e.preventDefault();
    window.location.hash = "#/";
    window.location.reload();
  };

  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <Canyon404
        errorCode="500"
        title="El sistema se cayó"
        subtitle="Nuestros servidores chocaron contra un cactus. ¡Estamos en eso!"
        onHome={this.volver}
      />
    );
  }
}
