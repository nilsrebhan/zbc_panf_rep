sap.ui.define([], function () {
    "use strict";

    return {

        /**
         * Rounds the number unit value to 2 digits
         * @public
         * @param {string} sValue the number string to be rounded
         * @returns {string} sValue with 2 digits rounded
         */
        numberUnit: function (sValue) {
            if (!sValue) {
                return "";
            }
            return parseFloat(sValue).toFixed(2);
        },
        formatCurrentStatusText: function (sStatus, oResourceBundle) {
            this._oResourceBundle = this.getModel("i18n").getResourceBundle()
            switch (sStatus) {
                case "APPROVED":
                    return this._oResourceBundle.getText("approved");
                case "REJECTED":
                    return this._oResourceBundle.getText("rejected");
                case "PROCESSED":
                    return this._oResourceBundle.getText("processed");
                case "RESENT":
                    return this._oResourceBundle.getText("resent");
                case "WITHDRAWN":
                    return this._oResourceBundle.getText("withdrawn");
                case "BACK":
                    return this._oResourceBundle.getText("back");
                case "DRAFT":
                    return this._oResourceBundle.getText("processDraft");
                case "ERROR":
                    return this._oResourceBundle.getText("error");
                case "FORWARDED":
                    return this._oResourceBundle.getText("forwarded");
                case "BACKTOUSER":
                    return this._oResourceBundle.getText("backtouser");
                case "READY":
                    return this._oResourceBundle.getText("ready");
                case "COMPLETED":
                    return this._oResourceBundle.getText("completed");
                default: //fallback
                    return "";
            }
        },
        formatDateUTCToDateLocal: function (oDate) {
            if (oDate) {
                var oLocalDate;
                if (oDate instanceof Date) {
                    oLocalDate = this.formatter.dateToLocal(oDate);
                } else {
                    oLocalDate = oDate.toString();
                    var oMatchedDate = oLocalDate.match(/\d+/);
                    if (oMatchedDate.index > 0) {
                        oLocalDate = this.formatter.dateToLocal(new Date(parseInt(oMatchedDate[0], 10)));
                    } else {
                        oLocalDate = this.formatter.dateToLocal(new Date(parseInt(oLocalDate, 10)));
                    }

                }
                var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
                    style: "medium"
                });
                return oDateFormat.format(oLocalDate);
            } else {
                return oDate;
            }

        },
        formatItemStatus: function (sStatus) {
            switch (sStatus) {
                case "DRAFT":
                    return sap.ui.core.ValueState.Warning;
                case "COMPLETED":
                    return sap.ui.core.ValueState.Success;
                case "STARTED":
                    return sap.ui.core.ValueState.None;
                case "WITHDRAWN":
                case "ERROR":
                case "ARCHIVED":
                    return sap.ui.core.ValueState.Error;
                default: //fallback (should not happen)
                    return sap.ui.core.ValueState.None;
            }
        },
        dateToLocal: function (oDate) {
            if (!oDate) {
                return undefined;
            }
            var _oDate = new Date(oDate.getTime());
            _oDate.setMinutes(_oDate.getMinutes() + oDate.getTimezoneOffset());
            return _oDate;
        },
         formatTime : function(oTime) {
		// To get time in Step Details Popup		
		if (oTime) {
			var sHours = new Date(oTime.ms).getUTCHours();
			if (sHours < 10) {
				sHours = "" + 0 + sHours;
			}
			var sMinutes = new Date(oTime.ms).getUTCMinutes();
			if (sMinutes < 10) {
				sMinutes = "" + 0 + sMinutes;
			}
			var sSeconds = new Date(oTime.ms).getUTCSeconds();
			if (sSeconds < 10) {
				sSeconds = "" + 0 + sSeconds;
			}
			var sTime = sHours + ":" + sMinutes + ":" + sSeconds;
		}
		return sTime;
	}

    };

});