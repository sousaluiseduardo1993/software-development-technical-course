package aula08exercicio_24_07_2025;

import java.io.File;
import java.io.FileNotFoundException;
import java.util.Scanner;

public class LeituraAlunos {

    public static void main(String[] args) {
        try {
            File arquivo = new File("alunos.txt");
            Scanner leitor = new Scanner(arquivo);

            int contador = 0;
            double soma = 0;

            System.out.println("Alunos cadastrados:\n");

            while (leitor.hasNextLine()) {
                String linha = leitor.nextLine();
                String[] partes = linha.split(";");

                String nome = partes[0];
                double nota = Double.parseDouble(partes[1]);

                Aluno a = new Aluno(nome, nota);

                System.out.println("Aluno: " + a.getNome() + " | Nota: " + a.getNota());

                soma += a.getNota();
                contador++;
            }

            leitor.close();

            if (contador > 0) {
                double media = soma / contador;
                System.out.println("\nMédia geral das notas: " + media);
            } else {
                System.out.println("Nenhum aluno encontrado.");
            }

        } catch (FileNotFoundException e) {
            System.out.println("Erro: arquivo não encontrado!");
            e.printStackTrace();
        }
    }
}
