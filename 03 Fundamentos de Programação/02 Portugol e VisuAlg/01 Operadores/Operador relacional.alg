Algoritmo "Relacional"
// Disciplina   : [Linguagem e Lógica de Programação]
// Professor    : Hudson Neves
// Descrição    : Aqui você descreve o que o programa faz! (função)
// Autor(a)     : Luis Eduardo de Sousa
// Data atual   : 07/05/2025

Var
    // Seção de Declarações das variáveis
    nota1, nota2: real

Inicio
    // Seção de Comandos, procedimento, funções, operadores, etc...
    escreva("Digite a primeira nota: ")
    leia(nota1)

    escreva("Digite a segunda nota: ")
    leia(nota2)

    se nota1 > nota2 entao
        escreval("A primeira nota é maior")
    senao
        escreval("A segunda nota é maior ou igual")
    fimse

Fimalgoritmo
