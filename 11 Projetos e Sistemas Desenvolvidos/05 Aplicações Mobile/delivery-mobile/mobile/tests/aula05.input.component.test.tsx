/**
 * AULA 05 - Testes para Componente Input
 * 
 * Validação estrutural de:
 * - Renderização
 * - Interações
 * - Estados (erro, validação)
 */

import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { Input } from "../src/components/Input";

describe("Input Component", () => {
  /**
   * TESTE ESTRUTURAL 01 - RENDERIZAÇÃO ✅
   * 
   * Valida se o componente renderiza corretamente com props
   */
  it("should render with label and placeholder", () => {
    // Arrange
    const props = {
      label: "E-mail",
      placeholder: "Digite seu e-mail",
      value: "",
      onChangeText: jest.fn(),
    };

    // Act
    const { getByText, getByPlaceholderText } = render(<Input {...props} />);

    // Assert
    expect(getByText("E-mail")).toBeTruthy();
    expect(getByPlaceholderText("Digite seu e-mail")).toBeTruthy();
  });

  /**
   * TESTE ESTRUTURAL 02 - INTERAÇÃO ✅
   * 
   * Valida se o componente responde a mudanças de texto
   */
  it("should call onChangeText when input value changes", () => {
    // Arrange
    const onChangeText = jest.fn();
    const props = {
      placeholder: "Digite algo",
      value: "",
      onChangeText,
    };

    // Act
    const { getByPlaceholderText } = render(<Input {...props} />);
    const input = getByPlaceholderText("Digite algo");
    
    fireEvent.changeText(input, "novo valor");

    // Assert
    expect(onChangeText).toHaveBeenCalledWith("novo valor");
  });

  /**
   * TESTE ESTRUTURAL 03 - ERRO ⚠️
   * 
   * Valida se exibe mensagem de erro quando houver validação
   */
  it("should display error message when errorMessage prop is provided", () => {
    // Arrange
    const errorMessage = "Este campo é obrigatório";
    const props = {
      label: "Email",
      placeholder: "Digite seu e-mail",
      value: "",
      onChangeText: jest.fn(),
      errorMessage,
    };

    // Act
    const { getByText } = render(<Input {...props} />);

    // Assert
    expect(getByText(errorMessage)).toBeTruthy();
  });

  /**
   * TESTE ESTRUTURAL 04 - TEXTO SEGURO
   * 
   * Valida se renderiza corretamente com secureTextEntry para senhas
   */
  it("should render as secure input for passwords", () => {
    // Arrange
    const props = {
      label: "Senha",
      placeholder: "Digite sua senha",
      value: "",
      onChangeText: jest.fn(),
      secureTextEntry: true,
    };

    // Act
    const { getByText } = render(<Input {...props} />);

    // Assert
    expect(getByText("Senha")).toBeTruthy();
  });

  /**
   * TESTE ESTRUTURAL 05 - VALOR INICIAL
   * 
   * Valida se exibe o valor inicial corretamente
   */
  it("should display initial value", () => {
    // Arrange
    const props = {
      placeholder: "Digite aqui",
      value: "valor inicial",
      onChangeText: jest.fn(),
    };

    // Act
    const { getByDisplayValue } = render(<Input {...props} />);

    // Assert
    expect(getByDisplayValue("valor inicial")).toBeTruthy();
  });
});
