{pkgs}: {
  deps = [
    pkgs.gcc
    pkgs.gnumake
    pkgs.pixman
    pkgs.librsvg
    pkgs.giflib
    pkgs.libjpeg
    pkgs.pango
    pkgs.cairo
    pkgs.pkg-config
    pkgs.python3
  ];
}
