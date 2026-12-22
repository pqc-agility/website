---
title: Cloud load balancers, CDNs and API gateways
description: Protect data in transit through cloud services. Which load balancers, CDNs and API gateways on AWS, Azure, Google Cloud, DigitalOcean, VMware, Nutanix and Proxmox support post-quantum hybrid key exchange, and what to change.
sidebar: { label: Cloud and load balancers }
---

This page is about **data in transit**: making the connections through your cloud services safe against *harvest now, decrypt later*. If a cloud service terminates TLS for you, meaning that it decrypts the traffic, the provider's settings decide whether visitors get post-quantum hybrid key exchange, not your server's. Some services already do it by default, some need one setting, and some cannot do it yet.

In the tables, **Post-quantum hybrid** means TLS 1.3 with a [post-quantum hybrid key exchange](/docs/concepts/#terms-we-use), usually `X25519MLKEM768`. It has nothing to do with hybrid cloud.

:::note[About this page]
We compared every entry with the provider's own documentation on 21 December 2026. We have not tested these services ourselves, and support can differ by region, plan, product type and date. "Not documented" means that we found no statement about it, not that it is impossible.

The provider's documentation always takes precedence. Try a change on a test system first, and [check your own address](#check-your-own-address) afterwards. This page is general information, not advice for your system. We have no relationship with any provider on it, and product names belong to their owners.
:::

This page does not cover data at rest, such as databases, files and backups. For those, see [Stay Protected](../../stay-protected/). Certificates come [later](../#do-you-need-a-new-certificate).

## Two connections, not one

A load balancer or CDN that terminates TLS opens a second connection to your application. Look at both:

* **Front:** visitor to load balancer. This crosses the public internet, so do it first.
* **Back:** load balancer to your application. Often still classical, even where the front is post-quantum hybrid.

A **layer 4** load balancer can forward the encrypted traffic without decrypting it, which is called **TLS passthrough**. There is then only one TLS connection, and your own server decides, so [configure the server](../#1-configure-your-server).

:::note[Why some names still say SSL]
SSL is the old, insecure predecessor of TLS and should not be in use anywhere. Many products kept the word in setting names such as `ssl_policy`, but they configure TLS. We write TLS, and give the product's own name where you need it to find a setting.
:::

## AWS

| Service | Front | Back | What to do |
| :--- | :--- | :--- | :--- |
| [Application Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html) | Post-quantum hybrid with a `PQ` policy | AWS then uses a `PQ` policy here too, for targets reached over HTTPS that support it | Set a `PQ` policy on every HTTPS listener |
| [Network Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/describe-ssl-policies.html), TLS listener | Post-quantum hybrid with a `PQ` policy | The same | The same. For TLS passthrough, use a TCP listener |
| [Classic Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/classic/elb-security-policy-table.html) | No: its policies end at TLS 1.2 | No | Move to an Application or Network Load Balancer |
| [CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/secure-connections-supported-viewer-protocols-ciphers.html) | [Post-quantum hybrid by default](https://aws.amazon.com/about-aws/whats-new/2025/09/amazon-cloudfront-TLS-policy-post-quantum-support) | [Classical groups only](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/secure-connections-supported-ciphers-cloudfront-to-origin.html) | Nothing for the front. Policy `TLSv1.3_2025` refuses TLS 1.2 |
| [API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-security-policies-list.html), REST APIs | Post-quantum hybrid with a `PQ` policy, on Regional and private endpoints. Not on edge-optimized ones | TLS 1.2 only | Choose a policy with `PQ` in its name, for example `SecurityPolicy_TLS13_1_2_PQ_2025_09`. It also needs an [endpoint access mode](https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-custom-domain-tls-version.html) |
| [API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-custom-domain-tls-version.html), HTTP and WebSocket APIs | TLS 1.3 is accepted; post-quantum hybrid is not documented | Not documented | Put CloudFront in front to protect the visitor's side |

:::caution[Load balancers made with Terraform, CloudFormation, CDK or the CLI]
The AWS console picks a post-quantum policy for a new listener. The CLI, CloudFormation and CDK still default to `ELBSecurityPolicy-2016-08`, which has none, and the [Terraform provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lb_listener) documents the same default. Many examples also name that policy. So set the policy yourself, as shown under [infrastructure as code](#infrastructure-as-code).
:::

```bash title="Application or Network Load Balancer"
# TLS 1.3 preferred, TLS 1.2 still allowed. Use ELBSecurityPolicy-TLS13-1-3-PQ-2025-09 for TLS 1.3 only.
aws elbv2 modify-listener --listener-arn <listener-arn> \
  --ssl-policy ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09
```

Both load balancers can log the key exchange of each connection: connection logs on the Application Load Balancer, access logs on the Network Load Balancer.

## Microsoft Azure

| Service | Front | Back | What to do |
| :--- | :--- | :--- | :--- |
| [Front Door](https://learn.microsoft.com/en-us/azure/frontdoor/tls-key-exchange-policy), Standard and Premium | Post-quantum hybrid by default | Separate connection that this policy does not control | Keep the key exchange policy `Standard`. `Enhanced` leaves out `X25519MLKEM768` but keeps `SecP256r1MLKEM768` |
| [Application Gateway](https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-ssl-policy-overview) | TLS 1.3 on the v2 types; post-quantum hybrid is not documented | TLS 1.3 preferred; post-quantum hybrid is not documented | Use a 2022 policy for TLS 1.3. Put Front Door in front for post-quantum hybrid |
| [API Management](https://learn.microsoft.com/en-us/azure/api-management/api-management-howto-manage-protocols-ciphers) | TLS 1.3; post-quantum hybrid is not documented | TLS 1.3 is optional; post-quantum hybrid is not documented | The same |
| [App Service and Functions](https://azure.github.io/AppService/2026/11/09/post-quantum-tls-app-service-azure-functions.html) | Post-quantum hybrid, being introduced in stages | Not covered yet | Nothing: there is no setting. Check your own address |
| [Load Balancer](https://learn.microsoft.com/en-us/azure/load-balancer/load-balancer-overview) | Layer 4 | | Configure your own server |

## Google Cloud

| Service | Front | Back | What to do |
| :--- | :--- | :--- | :--- |
| [Application Load Balancers](https://docs.cloud.google.com/load-balancing/docs/post-quantum-tls), and the global external and classic proxy Network Load Balancers | Post-quantum hybrid by default since October 2026 | Not covered | Check that no TLS policy, which Google calls an *SSL policy*, says `DEFERRED` |
| Other proxy Network Load Balancers | Not on Google's list | Not covered | Ask Google, or use a type on the list |
| Passthrough Network Load Balancers | Layer 4 | | Configure your own server |
| [Apigee](https://docs.cloud.google.com/apigee/docs/release/release-notes) | Decided by the load balancer you put in front of it | Post-quantum hybrid to your services is available but off by default (release of 10 December 2026) | See the release notes for the setting |

Without such a policy, Google's load balancers still accept TLS 1.0. This makes TLS 1.3 the only version:

```bash title="Global external Application Load Balancer"
gcloud compute ssl-policies create tls13-pq-hybrid \
  --profile RESTRICTED --min-tls-version 1.3 --post-quantum-key-exchange ENABLED
gcloud compute target-https-proxies update <proxy-name> --ssl-policy tls13-pq-hybrid
```

## DigitalOcean and other clouds

| Service | Status | What to do |
| :--- | :--- | :--- |
| [DigitalOcean Load Balancers](https://docs.digitalocean.com/products/networking/load-balancers/details/features/) | Post-quantum hybrid is not documented | Use [TLS passthrough](https://docs.digitalocean.com/products/networking/load-balancers/how-to/ssl-passthrough/), which DigitalOcean calls *SSL passthrough*, and configure your own server. DigitalOcean [reports its progress here](https://www.digitalocean.com/blog/post-quantum-cryptography-at-digitalocean) |
| Load balancers of [Oracle Cloud](https://docs.oracle.com/en-us/iaas/Content/Balance/Tasks/managingciphersuites.htm), [IBM Cloud](https://cloud.ibm.com/docs/vpc?topic=vpc-load-balancers) and [Alibaba Cloud](https://www.alibabacloud.com/help/en/slb/application-load-balancer/user-guide/tls-security-policies) | Post-quantum hybrid is not documented in the pages we read | Ask the provider. Until then, use TLS passthrough to your own server. For Alibaba Cloud, see also ESA under [CDNs](#cdns) |

## Your own data centre

| Platform | Built in | Options that support post-quantum hybrid key exchange |
| :--- | :--- | :--- |
| VMware | [Avi Load Balancer](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/avi-load-balancer/avi-load-balancer/32-1/vmware-avi-load-balancer-configuration-guide/security/ssl-tls-profile/ssl-profile-templates/post-quantum-cryptography.html) 31.2.1 or later: set *EC Named Curve* in the TLS profile, shown as *SSL/TLS Profile*. Its post-quantum options do not work with FIPS mode on | Any in the next table |
| Nutanix | [Flow's load balancer](https://www.nutanix.com/tech-center/blog/nutanix-flow-smarter-l4-load-balancing) works at layer 4, so your own server decides | Any in the next table. Nutanix names Traefik and F5 as partners |
| Proxmox VE | We found none for applications. One for HTTP and TLS is on the [roadmap](https://pve.proxmox.com/wiki/Roadmap) | A virtual machine with HAProxy, nginx or Caddy |

These run on any of the three:

| Product | Needs |
| :--- | :--- |
| nginx, HAProxy, Caddy, Apache | See the [tested configurations](../#1-configure-your-server) |
| [F5 BIG-IP](https://techdocs.f5.com/en-us/bigip-21-1-0/big-ip-system-ssl-administration/integrating-pqc-on-the-client-side.html) | 17.5.1 or later. Add `X25519MLKEM768` in a cipher rule, and use it in the TLS profiles for both sides, which F5 calls *Client SSL* and *Server SSL* |
| [NetScaler](https://docs.netscaler.com/en-us/citrix-adc/current-release/ssl/hybrid-pqc.html) | A current 14.1 release with the feature named *Enhanced SSL Profile*. Documented for the front connection |

## CDNs

| CDN | Front | Back |
| :--- | :--- | :--- |
| [Cloudflare](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-cloudflare-products/) | Post-quantum hybrid, [negotiated automatically](https://blog.cloudflare.com/post-quantum-visibility/) when TLS 1.3 is on | [Post-quantum hybrid if your server supports it](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-to-origin/). With the setting *Post-quantum hybrid*, Cloudflare offers only post-quantum hybrid groups |
| [Fastly](https://www.fastly.com/blog/post-quantum-key-exchange-origins/) | Post-quantum hybrid, already on for most customers | On by default in Compute. For delivery services, check the host setting *Enable post-quantum key exchange*: on 3 December 2026 Fastly announced it as the coming default |
| [Akamai](https://www.akamai.com/blog/security/2026/dec/post-quantum-cryptography-move-calmly-with-urgency) | Post-quantum hybrid by default since 2026, when TLS 1.3 is on | Off until you add the behaviour *Post Quantum Cryptography (PQC) to Origin* in Property Manager |
| [Alibaba Cloud ESA](https://www.alibabacloud.com/help/en/edge-security-acceleration/esa/user-guide/post-quantum-encryption) | Post-quantum hybrid by default | Post-quantum hybrid by default, if your server supports it |
| CloudFront, Azure Front Door | See AWS and Azure above | |

## API gateways you run yourself

| Gateway | Status |
| :--- | :--- |
| [Kong](https://konghq.com/blog/engineering/post-quantum-cryptography-pqc-in-kong-api-ai-gateway) | Releases built with OpenSSL 3.5, usually on by default. Not in the FIPS builds |
| [Tyk](https://tyk.io/blog/post-quantum-protection-on-by-default/) | 5.8.16, 5.13.2, 5.15.0 or later in each series: on by default in both directions |

## Infrastructure as code

If Terraform, CloudFormation or a similar tool manages your cloud, make the change there. A change made by hand in the console is undone at the next run, or reported as drift. Search your code for `ELBSecurityPolicy-` to find old policies.

We checked these settings against the provider documentation in December 2026 (Terraform providers `aws` 6.75, `google` 8.12 and `azurerm` 5.16). They are extracts: keep your other settings, and read the plan before you apply it.

### Terraform

```hcl title="AWS: Application Load Balancer. For a Network Load Balancer, use protocol TLS"
resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.main.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09"
  certificate_arn   = aws_acm_certificate.main.arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app.arn
  }
}
```

```hcl title="AWS: API Gateway REST API on a Regional custom domain"
resource "aws_api_gateway_domain_name" "api" {
  domain_name              = "api.example.com"
  regional_certificate_arn = aws_acm_certificate.api.arn
  security_policy          = "SecurityPolicy_TLS13_1_2_PQ_2025_09"
  endpoint_access_mode     = "BASIC" # AWS recommends moving to STRICT after testing

  endpoint_configuration {
    types = ["REGIONAL"]
  }
}
```

```hcl title="Google Cloud: global external Application Load Balancer"
resource "google_compute_ssl_policy" "tls13_hybrid" {
  name                      = "tls13-pq-hybrid"
  profile                   = "RESTRICTED"
  min_tls_version           = "TLS_1_3"
  post_quantum_key_exchange = "ENABLED"
}

resource "google_compute_target_https_proxy" "main" {
  name             = "main"
  url_map          = google_compute_url_map.main.id
  ssl_certificates = [google_compute_ssl_certificate.main.id]
  ssl_policy       = google_compute_ssl_policy.tls13_hybrid.id
}
```

| Service | In Terraform |
| :--- | :--- |
| CloudFront | Nothing needed: post-quantum hybrid is on for every policy. For TLS 1.3 only, set `minimum_protocol_version = "TLSv1.3_2025"` in `viewer_certificate`, with your own certificate |
| Azure Front Door | Nothing needed: `Standard` is the default. The [custom domain resource](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/cdn_frontdoor_custom_domain) documents no setting for the key exchange policy |
| Cloudflare | Keep the zone setting `tls_1_3` on |

### CloudFormation

```yaml title="AWS: Application Load Balancer"
HttpsListener:
  Type: AWS::ElasticLoadBalancingV2::Listener
  Properties:
    LoadBalancerArn: !Ref LoadBalancer
    Port: 443
    Protocol: HTTPS
    SslPolicy: ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09
    Certificates:
      - CertificateArn: !Ref Certificate
    DefaultActions:
      - Type: forward
        TargetGroupArn: !Ref TargetGroup
```

OpenTofu, Pulumi and CDK create the same resources, so the policy names above apply there too. To keep old policies from coming back, add a check for them to your CI or policy tool.

## If your service cannot do it yet

1. **Put a service that can in front of it**, such as a CDN. This protects the visitor's side only, and the connection behind it stays classical.
2. **Use TLS passthrough** to a server that you configure. You lose features that need to read the traffic, such as routing by path.
3. **Ask the provider for a date**, and note the gap in your [inventory](../inventory/).

## Check your own address

With OpenSSL 3.5 or later:

```bash title="Check"
openssl s_client -connect www.example.com:443 -servername www.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null | grep "Negotiated TLS1.3 group"
```

`X25519MLKEM768` in the answer means the front supports it. No answer means that it does not, or that the address cannot be reached. This check says nothing about the connection behind it: for that, look at your application server's [TLS log](../#5-measure-what-is-left).

:::note[Found something out of date?]
Providers change these settings often. Use the *Edit page* link below, or [open an issue](https://github.com/pqc-agility/website/issues).
:::
