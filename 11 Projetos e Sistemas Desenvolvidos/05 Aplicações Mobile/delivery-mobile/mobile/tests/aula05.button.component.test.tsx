/**
 * AULA 05 - Testes para Componente Button
 * 
 * Validação estrutural de:
 * - Renderização
 * - Interações (clique)
 * - Estados (loading, disabled)
 */

import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { Button } from "../src/components/Button";

describe("Button Component", () => {
  /**
   * TESTE ESTRUTURAL 01 - RENDERIZAÇÃO ✅
   * 
   * Valida se o botão renderiza com o título correto
   */
  it("should render button with title", () => {
    // Arrange
    const props = {
      title: "Entrar",
      onPress: jest.fn(),
    };

    // Act
    const { getByText } = render(<Button {...props} />);

    // Assert
    expect(getByText("Entrar")).toBeTruthy();
  });

  /**
   * TESTE ESTRUTURAL 02 - INTERAÇÃO ✅
   * 
   * Valida se o botão executa callback ao ser pressionado
   */
  it("should call onPress when button is pressed", () => {
    // Arrange
    const onPress = jest.fn();
    const props = {
      title: "Enviar",
      onPress,
    };

    // Act
    const { getByText } = render(<Button {...props} />);
    const button = getByText("Enviar");
    
    fireEvent.press(button);

    // Assert
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  /**
   * TESTE ESTRUTURAL 03 - ESTADO LOADING ⚠️
   * 
   * Valida se o botão exibe estado de carregamento
   */
  it("should display loading state when isBusy is true", () => {
    // Arrange
    const props = {
      title: "Carregando...",
      onPress: jest.fn(),
      isBusy: true,
    };

    // Act
    const { getByTestId, queryByText } = render(<Button {...props} />);

    // Assert
    expect(getByTestId("spinner")).toBeTruthy();
    expect(queryByText("Carregando...")).toBeNull();
  });

  /**
   * TESTE ESTRUTURAL 04 - DESABILITADO
   * 
   * Valida se o botão fica desabilitado
   */
  it("should be disabled when isDisabled prop is true", () => {
    // Arrange
    const onPress = jest.fn();
    const props = {
      title: "Desabilitado",
      onPress,
      isDisabled: true,
    };

    // Act
    const { getByText } = render(<Button {...props} />);
    const button = getByText("Desabilitado");
    
    fireEvent.press(button);

    // Assert
    // Quando desabilitado, não deve chamar onPress
    expect(onPress).not.toHaveBeenCalled();
  });

  /**
   * TESTE ESTRUTURAL 05 - VARIAÇÕES DE INTENT
   * 
   * Valida diferentes estilos de botão
   */
  it("should render button with different intents", () => {
    // Arrange & Act & Assert - Primary intent
    const { getByText: getByText1 } = render(
      <Button title="Primary" onPress={jest.fn()} intent="primary" />
    );
    expect(getByText1("Primary")).toBeTruthy();

    // Ghost intent
    const { getByText: getByText2 } = render(
      <Button title="Ghost" onPress={jest.fn()} intent="ghost" />
    );
    expect(getByText2("Ghost")).toBeTruthy();
  });

  /**
   * TESTE ESTRUTURAL 06 - PRESSIONADO MÚLTIPLAS VEZES
   * 
   * Valida se múltiplos cliques funcionam
   */
  it("should handle multiple presses", () => {
    // Arrange
    const onPress = jest.fn();
    const props = {
      title: "Multi Click",
      onPress,
    };

    // Act
    const { getByText } = render(<Button {...props} />);
    const button = getByText("Multi Click");
    
    fireEvent.press(button);
    fireEvent.press(button);
    fireEvent.press(button);

    // Assert
    expect(onPress).toHaveBeenCalledTimes(3);
  });
});
