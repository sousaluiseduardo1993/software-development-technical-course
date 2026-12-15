function validateLogin(email, password) {

  // Remove espaços extras
  const cleanEmail = email?.toString().trim();
  const cleanPassword = password?.toString();

  // Verifica se email existe
  if (!cleanEmail) {
    return {
      success: false,
      message: 'E-mail é obrigatório'
    };
  }

  // Verifica formato do email
  if (!cleanEmail.includes('@')) {
    return {
      success: false,
      message: 'E-mail inválido'
    };
  }

  // Verifica senha vazia
  if (!cleanPassword) {
    return {
      success: false,
      message: 'Senha é obrigatória'
    };
  }

  // Verifica tamanho mínimo
  if (cleanPassword.length < 6) {
    return {
      success: false,
      message: 'Senha deve ter no mínimo 6 caracteres'
    };
  }

  // Login válido
  return {
    success: true,
    message: 'Login válido'
  };
}

module.exports = {
  validateLogin
};
