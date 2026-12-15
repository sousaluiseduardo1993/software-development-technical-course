package exe_20_07_2025;

public class TesteAnimais {

    public static void main(String[] args) {
        Cachorro dog = new Cachorro();
        dog.setPeso(10.5);
        dog.setIdade(3);
        dog.setQtdMembros(4);
        dog.setCorPelo("Marrom");

        dog.locomover();   // Correndo
        dog.alimentar();   // Comendo ração
        dog.emitirSom();   // Latindo

        System.out.println("-----");

        Canguru kan = new Canguru();
        kan.setPeso(35.2);
        kan.setIdade(5);
        kan.setQtdMembros(4);
        kan.setCorPelo("Cinza");

        kan.locomover();   // Saltando
        kan.alimentar();   // Comendo vegetais
        kan.emitirSom();   // Som de canguru
    }
}
