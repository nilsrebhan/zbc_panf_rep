sap.ui.define([
	"sap/ui/base/Object",
	"sap/ui/model/json/JSONModel"
], function (UI5Object,JSONModel) {
	"use strict";

	return UI5Object.extend("phs.hcm.zbcpanfrep.js.AAAFunctions", {

		constructor: function (oComponent) {
			
		},
        assignComponentModels : function(that){

            var jsonModels = ["runtime","me","filterModel","kpi","chart"];

			for (let index = 0; index < jsonModels.length; index++) {
				const jsonModel = jsonModels[index];
				
				that.getView().setModel(that.getOwnerComponent().getModel(jsonModel), jsonModel);
			}

			// transfer default Model
			if(that.getOwnerComponent().getModel()){
				that.getView().setModel(that.getOwnerComponent().getModel());
			}
			// transfer i18n Model
			if(that.getOwnerComponent().getModel("i18n")){
				that.getView().setModel(that.getOwnerComponent().getModel("i18n"),"i18n");
			}
        }
	});
});