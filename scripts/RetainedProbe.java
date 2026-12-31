import java.sql.*;
import java.util.Properties;
import java.net.InetAddress;
import com.mergebase.MergeBaseApplication;

// Compiled outside the application jar by verify-retained.mjs. Redirect only the
// ephemeral TCP port. The real JDBC driver still verifies the DNS SAN and CA.
public final class RetainedProbe extends org.postgresql.Driver {
    private static final String HOST = "ep-cp08.local.neon.tech";

    @Override public Connection connect(String url, Properties info) throws SQLException {
        String db = System.getenv("MB_DATABASE");
        if (!"mergebase_dev".equals(db) && !"mergebase_staging".equals(db))
            throw new SQLException("Unexpected test database");
        String expected = "jdbc:postgresql://" + HOST + ":5432/" + db + "?";
        if (!url.startsWith(expected) || !"verify-full".equals(info.getProperty("sslmode")))
            throw new SQLException("Unexpected test endpoint");
        return super.connect(url.replace(":5432/", ":" + Integer.getInteger("probe.port") + "/"), info);
    }

    public static void main(String[] args) throws Exception {
        int port = Integer.getInteger("probe.port");
        if (port < 1024 || port == 5432 || port > 65535 ||
                !InetAddress.getByName(HOST).getHostAddress().equals("127.0.0.1"))
            throw new IllegalStateException("Loopback test only");
        for (var driver : DriverManager.drivers().toList()) DriverManager.deregisterDriver(driver);
        DriverManager.registerDriver(new RetainedProbe());
        MergeBaseApplication.main(args);
    }
}
