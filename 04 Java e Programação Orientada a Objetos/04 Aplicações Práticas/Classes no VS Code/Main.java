class Classe1 {
    Classe2[] classes = { new Classe2(), new Classe2() };

    void listarValores() {
        for (Classe2 c : classes) {
            System.out.println(c.valor);
        }
        System.out.println("A soma dos valores é " + somarValores());
    }

    int somarValores() {
        int total = 0;
        for (Classe2 c : classes) {
            total += c.numero;
        }
        return total;
    }
}

class Classe2 {
    int numero = 2;
    String valor = "Valor Exemplo";
}

public class Main {
    public static void main(String[] args) {
        new Classe1().listarValores();
    }
}
