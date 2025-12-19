/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define([
        "sap/ui/core/UIComponent",
        "sap/ui/Device",
        "phs/hcm/zbcpanfrep/model/models",
        "./js/AAARuntime"
    ],
    function (UIComponent, Device, models,AAARuntime) {
        "use strict";

        return UIComponent.extend("phs.hcm.zbcpanfrep.Component", {
            metadata: {
                manifest: "json"
            },

            /**
             * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
             * @public
             * @override
             */
            init: function () {
                // call the base component's init function
                UIComponent.prototype.init.apply(this, arguments);

                // initialize AAA Runtime
			    this._oAAARuntime = new AAARuntime(this);

                // enable routing
                this.getRouter().initialize();

                // set the device model
                this.setModel(models.createDeviceModel(), "device");
            }
        });
    }
);