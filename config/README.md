# Vendored configuration

The files in this directory were copied from
[spring-petclinic/spring-petclinic-microservices-config](https://github.com/spring-petclinic/spring-petclinic-microservices-config)
at commit `323993ce2519c6d02df63e08bf4458d123d3b611` (2026-05-02). That repository is licensed under the
Apache License, Version 2.0 (the same license as this repository, see [../LICENSE](../LICENSE)); it has no NOTICE file.

Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices): each file got a header
stating its origin (and a UTF-8 BOM was removed where present); the settings themselves are unchanged.

`docker-compose.yml` mounts this directory into `config-server` and enables the Spring Cloud Config `native`
profile, so the Docker stack no longer pulls its configuration from GitHub at startup. Configuration changes are
versioned together with the code on each branch.
