package br.com.veiculos.tipos;

import br.com.veiculos.model.Operacoes;
import br.com.veiculos.model.Veiculo;

public class Caminhao extends Veiculo implements Operacoes {
    private double capacidadeCarga;

    public Caminhao(String marca, String modelo, int ano, double preco, boolean disponivel, double capacidadeCarga) {
        super(marca, modelo, ano, preco, disponivel);
        this.capacidadeCarga = capacidadeCarga;
    }

    public double getCapacidadeCarga() {
        return capacidadeCarga;
    }

    @Override
    public double calcularSeguro() {
        return getPreco() * 0.05 * (1 + (2025 - getAno()) * 0.01);
    }

    @Override
    public void ligar() {
        System.out.println("Caminhão ligado.");
    }

    @Override
    public void desligar() {
        System.out.println("Caminhão desligado.");
    }

    @Override
    public void exibirInformacoes() {
        System.out.println("--- Caminhão ---");
        System.out.println("Marca: " + getMarca());
        System.out.println("Modelo: " + getModelo());
        System.out.println("Ano: " + getAno());
        System.out.println("Preço: R$ " + getPreco());
        System.out.println("Capacidade de carga: " + capacidadeCarga + " toneladas");
        System.out.println("Disponível: " + (disponivel ? "Sim" : "Não"));
    }
}
