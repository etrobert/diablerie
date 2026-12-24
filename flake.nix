{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-parts.url = "github:hercules-ci/flake-parts";
  };

  outputs =
    inputs@{ flake-parts, self, ... }:
    flake-parts.lib.mkFlake { inherit inputs; } {
      systems = [
        "x86_64-linux"
        "aarch64-darwin"
      ];

      perSystem =
        { pkgs, ... }:
        {
          packages.default = pkgs.buildNpmPackage {
            pname = "diablerie";
            version = "0.1.0";
            src = ./.;
            npmDeps = pkgs.importNpmLock { npmRoot = ./.; };
            npmConfigHook = pkgs.importNpmLock.npmConfigHook;
            nativeBuildInputs = [ pkgs.makeWrapper ];

            installPhase = ''
              runHook preInstall

              mkdir --parents $out/share $out/bin
              cp --recursive .next/standalone $out/share/diablerie
              cp --recursive .next/static $out/share/diablerie/.next/static
              cp --recursive public $out/share/diablerie/public
              # The store is read-only; the NixOS module creates this directory.
              ln --symbolic /var/cache/diablerie $out/share/diablerie/.next/cache
              makeWrapper ${pkgs.nodejs}/bin/node $out/bin/diablerie \
                --add-flags $out/share/diablerie/server.js

              runHook postInstall
            '';
          };

          formatter = pkgs.nixfmt;
        };

      flake.nixosModules.default =
        {
          config,
          lib,
          pkgs,
          ...
        }:
        let
          cfg = config.services.diablerie;
        in
        {
          options.services.diablerie = {
            enable = lib.mkEnableOption "the La Diablerie website";

            port = lib.mkOption {
              type = lib.types.port;
              default = 3000;
              description = "Port the website listens on, on every interface.";
            };

            environmentFile = lib.mkOption {
              type = lib.types.path;
              description = "File setting SMTP_URL, the account that sends booking emails: smtps://user%40example.com:password@host.";
            };
          };

          config = lib.mkIf cfg.enable {
            systemd.services.diablerie = {
              description = "La Diablerie website";
              wantedBy = [ "multi-user.target" ];
              environment.PORT = toString cfg.port;
              serviceConfig = {
                ExecStart = "${self.packages.${pkgs.stdenv.hostPlatform.system}.default}/bin/diablerie";
                EnvironmentFile = cfg.environmentFile;
                Restart = "on-failure";
                DynamicUser = true;
                CacheDirectory = "diablerie";
                StateDirectory = "diablerie";
              };
            };
          };
        };
    };
}
