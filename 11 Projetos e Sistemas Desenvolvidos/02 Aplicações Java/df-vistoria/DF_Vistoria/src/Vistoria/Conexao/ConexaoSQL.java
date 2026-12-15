package Vistoria.Conexao;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/** Cada DAO fecha a conexão da sua própria operação. */
public final class ConexaoSQL {
    private ConexaoSQL() {}

    public static Connection getConnection() throws SQLException {
        String url = System.getenv("DB_URL");
        if (url == null || url.trim().isEmpty()) {
            url = "jdbc:mysql://localhost:3306/sistema_vistoria_df";
        }
        String user = System.getenv("DB_USER");
        String password = System.getenv("DB_PASSWORD");
        if (user == null || user.trim().isEmpty() || password == null) {
            throw new SQLException("Configure DB_USER e DB_PASSWORD no ambiente da aplicação.");
        }
        return DriverManager.getConnection(url, user, password);
    }
}
