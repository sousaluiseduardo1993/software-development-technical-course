package br.com.dfvis.persistencia;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Utilitário simples para obter conexão JDBC.
 * Altere URL, USUARIO e SENHA para seu ambiente local.
 */
public class ConexaoBD {
    private static final String URL = "jdbc:mysql://localhost:3306/df_vistorias_basic?useSSL=false&serverTimezone=UTC";
    private static final String USUARIO = System.getenv("DB_USER");
    private static final String SENHA = System.getenv("DB_PASSWORD"); // altere aqui

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver"); // garante que driver esteja carregado
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
        }
    }

    public static Connection obterConexao() throws SQLException {
        return DriverManager.getConnection(URL, USUARIO, SENHA);
    }
}
