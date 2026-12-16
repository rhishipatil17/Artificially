import dns from "node:dns";
import net from "node:net";

// Node tries each address of a hostname in turn (IPv6 and IPv4) but, by default,
// gives each attempt only 250 ms to connect. A round trip to a distant Neon
// region often takes longer than that, so connections fail with
// "AggregateError [ETIMEDOUT]" (shown by Drizzle as "Failed query").
// Try IPv4 first and give each attempt a realistic amount of time.
dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);
