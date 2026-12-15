// Classe que representa um elemento da pilha
class Elemento {
    char valor;
    Elemento proximo;

    Elemento(char valor) {
        this.valor = valor;
        this.proximo = null;
    }
}

// Classe que representa a pilha
class Pilha {
    private Elemento topo;
    private int tamanho;

    public Pilha() {
        this.topo = null;
        this.tamanho = 0;
    }

    public void empilhar(char valor) {
        Elemento novo = new Elemento(valor);
        novo.proximo = topo;
        topo = novo;
        tamanho++;
    }

    public char desempilhar() {
        if (estaVazia()) {
            throw new IllegalStateException("Pilha vazia");
        }
        char valor = topo.valor;
        topo = topo.proximo;
        tamanho--;
        return valor;
    }

    public char topo() {
        if (estaVazia()) {
            throw new IllegalStateException("Pilha vazia");
        }
        return topo.valor;
    }

    public boolean estaVazia() {
        return topo == null;
    }

    public int getTamanho() {
        return tamanho;
    }
}

// Classe principal com o método main
public class cap04exe01pilha {
    public static void main(String[] args) {
        Pilha pilha = new Pilha();

        pilha.empilhar('A');
        pilha.empilhar('B');
        pilha.empilhar('C');

        System.out.println("Topo da pilha: " + pilha.topo());

        while (!pilha.estaVazia()) {
            System.out.println("Desempilhado: " + pilha.desempilhar());
        }
    }
}
