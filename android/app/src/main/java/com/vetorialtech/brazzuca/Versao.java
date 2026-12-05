package com.vetorialtech.brazzuca;

import android.content.Context;
import android.content.pm.PackageManager;

/** Número da versão instalada (o versionCode do APK). */
final class Versao {
    private Versao() {
    }

    @SuppressWarnings("deprecation")
    static int numero(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
        } catch (PackageManager.NameNotFoundException impossivel) {
            return 0;
        }
    }
}
