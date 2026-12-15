package br.com.veiculos.app;

import br.com.veiculos.tipos.Carro;
import br.com.veiculos.tipos.Moto;
import br.com.veiculos.tipos.Caminhao;

public class Principal {
    public static void main(String[] args) {

        Carro carro = new Carro("Toyota", "Corolla", 2020, 80000, true, 4);
        Moto moto = new Moto("Yamaha", "Fazer", 2019, 20000, false, 250);
        Caminhao caminhao = new Caminhao("Volvo", "FH", 2018, 150000, true, 25.0);

        // Carro
        carro.ligar();
        carro.exibirInformacoes();
        System.out.printf("Seguro do carro: R$ %.2f\n", carro.calcularSeguro());
        carro.desligar();
        System.out.println();

        // Moto
        moto.ligar();
        moto.exibirInformacoes();
        System.out.printf("Seguro da moto: R$ %.2f\n", moto.calcularSeguro());
        moto.desligar();
        System.out.println();

        // Caminhão
        caminhao.ligar();
        caminhao.exibirInformacoes();
        System.out.printf("Seguro do caminhão: R$ %.2f\n", caminhao.calcularSeguro());
        caminhao.desligar();
    }
}
