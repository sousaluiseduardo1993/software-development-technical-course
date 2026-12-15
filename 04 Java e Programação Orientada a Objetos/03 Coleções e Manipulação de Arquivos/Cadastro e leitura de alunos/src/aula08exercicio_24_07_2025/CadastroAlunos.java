package aula08exercicio_24_07_2025;

import java.io.FileWriter;
import java.io.PrintWriter;
import java.io.IOException;
import java.util.Scanner;

public class CadastroAlunos {

    public static void main(String[] args) {
        Scanner entrada = new Scanner(System.in);

        try {
            PrintWriter escritor = new PrintWriter(new FileWriter("alunos.txt", true));

            System.out.print("Quantos alunos deseja cadastrar? ");
            int qtd = entrada.nextInt();
            entrada.nextLine(); // limpar buffer

            for (int i = 0; i < qtd; i++) {
                System.out.print("Nome do aluno: ");
                String nome = entrada.nextLine();

                System.out.print("Nota do aluno: ");
                double nota = entrada.nextDouble();
                entrada.nextLine(); // limpar buffer

                Aluno a = new Aluno(nome, nota);
                escritor.println(a.getNome() + ";" + a.getNota());
            }

            escritor.close();
            System.out.println("Alunos cadastrados com sucesso!");

        } catch (IOException e) {
            System.out.println("Erro ao salvar os dados!");
            e.printStackTrace();
        }

        entrada.close();
    }
}
