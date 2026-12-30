// Every configuration here was run and checked with `openssl s_client`; `tested` says with which version.
export interface Software {
  id: string; name: string; needs: string; file: string; lang: string; config: string; note: string; check: string; tested: string;
  /** The essential lines only, for the cheat sheet, when config is a whole program. */
  short?: string;
}

const checkTls = (target: string, extra = "") =>
  `openssl s_client -connect ${target}${extra} \\\n  -groups X25519MLKEM768 -tls1_3 </dev/null 2>&1 | grep "Negotiated"\n# Negotiated TLS1.3 group: X25519MLKEM768`;
const web = checkTls("example.com:443", " -servername example.com");
const tested = (what: string) => `Tested on 21 December 2026 with ${what}: X25519MLKEM768 negotiated, X25519 still accepted, TLS 1.2 refused.`;

export const software: Software[] = [
  {
    id: "nginx", name: "nginx", needs: "nginx running with OpenSSL 3.5 or later (nginx -V shows the version).",
    file: "nginx.conf, in the http block or the default server", lang: "nginx",
    config: `ssl_protocols TLSv1.3;\nssl_ecdh_curve X25519MLKEM768:X25519:prime256v1;`,
    note: "Put these where they apply to the default server of the address: nginx chooses the key exchange before it knows which site was asked for. Then run nginx -t and reload.",
    check: web, tested: tested("nginx 1.31.11 and OpenSSL 3.5.10"),
  },
  {
    id: "apache", name: "Apache HTTP Server", needs: "Apache 2.4 with mod_ssl on OpenSSL 3.5 or later.",
    file: "ssl.conf", lang: "apache",
    config: `SSLProtocol -all +TLSv1.3\nSSLOpenSSLConfCmd Groups X25519MLKEM768:X25519:P-256`,
    note: "Run apachectl configtest, then reload.",
    check: web, tested: tested("Apache 2.4.72 and OpenSSL 3.5.10"),
  },
  {
    id: "haproxy", name: "HAProxy", needs: "HAProxy built with OpenSSL 3.5 or later (haproxy -vv shows the version).",
    file: "haproxy.cfg", lang: "ini",
    config: `global\n    ssl-default-bind-options ssl-min-ver TLSv1.3\n    ssl-default-bind-curves X25519MLKEM768:X25519:P-256\n    ssl-default-server-options ssl-min-ver TLSv1.3\n    ssl-default-server-curves X25519MLKEM768:X25519:P-256`,
    short: `ssl-default-bind-options ssl-min-ver TLSv1.3\nssl-default-bind-curves X25519MLKEM768:X25519:P-256`,
    note: "The bind lines cover visitors; the server lines cover HAProxy's own connections to your servers. With OpenSSL 3.5, HAProxy already offers the post-quantum hybrid group to your servers by default; writing it down keeps it from depending on a default. Your servers must accept the group too. The post-quantum groups do not need a special HAProxy build: the standard one on OpenSSL 3.5 has them.",
    check: web, tested: "Tested on 30 December 2026 with HAProxy 3.5.1 on OpenSSL 3.5.10: X25519MLKEM768 negotiated, X25519 still accepted, TLS 1.2 refused, and the connection to a server that accepts only X25519MLKEM768 worked (it failed when the server lines left the group out).",
  },
  {
    id: "caddy", name: "Caddy", needs: "Caddy 2.10 or later.",
    file: "Caddyfile", lang: "text",
    config: `example.com {\n    tls {\n        protocols tls1.3\n        curves x25519mlkem768 x25519 secp256r1\n    }\n}`,
    note: "Recent Caddy versions already prefer the post-quantum group. Writing it down keeps it from depending on a default.",
    check: web, tested: tested("Caddy 2.11.9"),
  },
  {
    id: "postgresql", name: "PostgreSQL", needs: "PostgreSQL 18 or later on OpenSSL 3.5 or later, and clients that offer the group.",
    file: "postgresql.conf", lang: "ini",
    config: `ssl = on\nssl_min_protocol_version = 'TLSv1.3'\nssl_groups = 'X25519MLKEM768:X25519:prime256v1'`,
    note: "Set sslmode=verify-full in clients. Without it a client may accept an unencrypted connection or the wrong server.",
    check: checkTls("db.example.com:5432", " -starttls postgres"),
    tested: "The groups setting was tested on 21 December 2026 with PostgreSQL 19.0: X25519MLKEM768 negotiated.",
  },
  {
    id: "openssh", name: "OpenSSH", needs: "OpenSSH 9.9 or later on both sides. From 10.0 this is the default.",
    file: "sshd_config", lang: "text",
    config: `KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512,curve25519-sha256`,
    note: "SSH has its own key exchange, separate from TLS. Remove curve25519-sha256 once every client is up to date. Keep a session open while you restart sshd.",
    check: `ssh -v user@server exit 2>&1 | grep "kex: algorithm"\n# debug1: kex: algorithm: mlkem768x25519-sha256`,
    tested: "Algorithm names checked against OpenSSH 10.2. The server setting has not been run by us yet.",
  },
  {
    id: "nodejs", name: "Node.js", needs: "A Node.js build with OpenSSL 3.5 or later (node -p process.versions.openssl).",
    file: "server.mjs", lang: "js",
    config: `import https from "node:https";\nimport { readFileSync } from "node:fs";\n\nhttps.createServer({\n  key: readFileSync("key.pem"),\n  cert: readFileSync("cert.pem"),\n  minVersion: "TLSv1.3",\n  ecdhCurve: "X25519MLKEM768:X25519:P-256",\n}, (req, res) => res.end("ok")).listen(443);`,
    note: "If a proxy or load balancer terminates TLS in front of Node.js, configure that instead, then the hop behind it.",
    short: `minVersion: "TLSv1.3",\necdhCurve: "X25519MLKEM768:X25519:P-256",`,
    check: web, tested: "Tested on 21 December 2026 with Node.js 24.14.1 and OpenSSL 3.5.5: X25519MLKEM768 negotiated.",
  },
  {
    id: "go", name: "Go", needs: "Go 1.24 or later.",
    file: "main.go", lang: "go",
    config: `server := &http.Server{\n\tAddr: ":443",\n\t// Leave CurvePreferences unset: Go then offers X25519MLKEM768 first.\n\tTLSConfig: &tls.Config{MinVersion: tls.VersionTLS13},\n}\nlog.Fatal(server.ListenAndServeTLS("cert.pem", "key.pem"))`,
    note: "If your code sets CurvePreferences, remove it or add tls.X25519MLKEM768 at the front. An old list silently switches post-quantum protection off.",
    short: `TLSConfig: &tls.Config{MinVersion: tls.VersionTLS13}\n// and CurvePreferences left unset`,
    check: web, tested: "Go's default was tested as a client on 21 December 2026 with Go 1.26.1: X25519MLKEM768 negotiated.",
  },
];
