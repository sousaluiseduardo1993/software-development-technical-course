# Cenários de login

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

Luis Eduardo 08/05/2026

TURMA: Técnico em Desenvolvimento de Sistemas

Respostas

### 1. Quais são os possíveis cenários de erro identificados?

Os cenários de erro identificados foram:

E-mail não informado

E-mail inválido

Senha vazia

Senha menor que o permitido (menos de 6 caracteres)

### 2. Qual é o cenário considerado válido?

O cenário válido é:

E-mail correto e senha correta

Exemplo:

Senha de demonstração

Resultado esperado:

Login válido

### 3. Por que testes negativos são importantes em sistemas de autenticação?

Os testes negativos são importantes porque ajudam a garantir a segurança e a confiabilidade do sistema, verificando se entradas inválidas são bloqueadas corretamente e evitando falhas no login.

Parte 2 — Construção de Casos de Teste

Caso de Teste

Entrada Esperada

Resultado Esperado

E-mail não informado

E-mail vazio

Exibir “E-mail é obrigatório”

E-mail inválido

usuario.com

Exibir “E-mail inválido”

Senha vazia

Senha vazia

Exibir “Senha é obrigatória”

Senha menor que o permitido

Senha com menos de 6 caracteres

Exibir “Senha deve ter no mínimo 6 caracteres”

Login válido

E-mail e senha corretos

Exibir “Login válido”
