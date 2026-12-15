Algoritmo "SelecionarCandidato"
// Disciplina   : [Linguagem e Lógica de Programação]
// Professor    : Hudson Neves
// Descrição    : Aqui você descreve o que o programa faz! (função)
// Autor(a)     : Luis Eduardo de Sousa
// Data atual   : 07/05/2025

Var
    // Seção de Declarações das variáveis
    nome: caractere
    idade, escolaridade: inteiro
    nota: real
    experiencia: logico

Inicio
    // Seção de Comandos, procedimento, funções, operadores, etc...
    escreva("Digite o nome: ")
    leia(nome)

    escreva("Digite a idade: ")
    leia(idade)

    escreva("Digite o nível de escolaridade (1-Fundamental, 2-Médio, 3-Superior, 4-Pós): ")
    leia(escolaridade)

    escreva("Digite a nota do teste técnico (0 a 10): ")
    leia(nota)

    escreva("Possui experiência profissional? (verdadeiro/falso): ")
    leia(experiencia)

    se (idade > 18) e (escolaridade >= 3) e (nota >= 7) e (experiencia) entao
        escreval("Candidato aprovado")
    senao
        escreval("Candidato reprovado")
    fimse

Fimalgoritmo
