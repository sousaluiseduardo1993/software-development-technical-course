package exe_20_07_2025;

public class Animal {
    private double peso;
    private int idade;
    private int qtdMembros;

    public Animal(double peso, int idade, int qtdMembros) {
        this.peso = peso;
        this.idade = idade;
        this.qtdMembros = qtdMembros;
    }

    // Getters
    public double getPeso() {
        return peso;
    }

    public int getIdade() {
        return idade;
    }

    public int getQtdMembros() {
        return qtdMembros;
    }

    // Setters
    public void setPeso(double peso) {
        this.peso = peso;
    }

    public void setIdade(int idade) {
        this.idade = idade;
    }

    public void setQtdMembros(int qtdMembros) {
        this.qtdMembros = qtdMembros;
    }

    // Métodos genéricos
    public void locomover() {
        System.out.println("Animal se locomovendo...");
    }

    public void alimentar() {
        System.out.println("Animal se alimentando...");
    }

    public void emitirSom() {
        System.out.println("Animal emitindo som...");
    }
}
