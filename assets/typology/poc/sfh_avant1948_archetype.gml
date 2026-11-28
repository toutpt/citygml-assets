<?xml version="1.0" encoding="UTF-8"?>
<!-- POC Step 4 — Archétype TABULA SFH "avant 1948" en CityGML 3.0 LOD2 avec
     ImplicitGeometry : la géométrie prototype (maison à toit deux pans,
     coordonnées locales centrées sur l'origine, base à z=0) est stockée une
     seule fois (gml:id="proto-solid-sfh") et instanciée deux fois dans le même
     fichier via deux matrices de transformation 4x4 différentes.
     CRS : EPSG:2154 (Lambert-93 / RGF93 v1). -->
<CityModel xmlns="http://www.opengis.net/citygml/3.0"
  xmlns:gml="http://www.opengis.net/gml/3.2"
  xmlns:core="http://www.opengis.net/citygml/3.0"
  xmlns:bldg="http://www.opengis.net/citygml/building/3.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  gml:id="citymodel-sfh-archetype-poc">
  <gml:name>Archétype TABULA SFH avant 1948 — POC ImplicitGeometry LOD2</gml:name>

  <!-- Instance 1 : translation simple en (2400000, 6700000, 0), matrice identité + translation -->
  <cityObjectMember>
    <bldg:Building gml:id="bldg-instance-1">
      <gml:name>SFH avant 1948 — instance 1 (translation 2400000, 6700000)</gml:name>
      <lod2ImplicitRepresentation>
        <core:ImplicitGeometry gml:id="implicit-geom-instance-1">
          <core:transformationMatrix>1 0 0 2400000 0 1 0 6700000 0 0 1 0 0 0 0 1</core:transformationMatrix>
          <core:referencePoint>
            <gml:Point gml:id="refpoint-instance-1" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
              <gml:pos>0 0 0</gml:pos>
            </gml:Point>
          </core:referencePoint>
          <core:relativeGeometry>
            <!-- Géométrie prototype de l'archétype, stockée une seule fois -->
            <gml:Solid gml:id="proto-solid-sfh" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
              <gml:exterior>
                <gml:Shell>
                  <!-- dalle de fondation (z=0) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-ground">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4 -3 0 -4 3 0 4 3 0 4 -3 0 -4 -3 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- mur sud (y=-3) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-wall-s">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4 -3 0 4 -3 0 4 -3 3 -4 -3 3 -4 -3 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- mur est (x=4) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-wall-e">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4 -3 0 4 3 0 4 3 3 4 -3 3 4 -3 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- mur nord (y=3) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-wall-n">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4 3 0 -4 3 0 -4 3 3 4 3 3 4 3 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- mur ouest (x=-4) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-wall-w">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4 3 0 -4 -3 0 -4 -3 3 -4 3 3 -4 3 0</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- pente de toit sud -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-roof-s">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4 -3 3 4 -3 3 4 0 5 -4 0 5 -4 -3 3</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- pente de toit nord -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-roof-n">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4 3 3 -4 3 3 -4 0 5 4 0 5 4 3 3</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- pignon ouest (x=-4) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-gable-w">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>-4 -3 3 -4 3 3 -4 0 5 -4 -3 3</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                  <!-- pignon est (x=4) -->
                  <gml:surfaceMember>
                    <gml:Polygon gml:id="proto-poly-gable-e">
                      <gml:exterior>
                        <gml:LinearRing>
                          <gml:posList>4 3 3 4 -3 3 4 0 5 4 3 3</gml:posList>
                        </gml:LinearRing>
                      </gml:exterior>
                    </gml:Polygon>
                  </gml:surfaceMember>
                </gml:Shell>
              </gml:exterior>
            </gml:Solid>
          </core:relativeGeometry>
        </core:ImplicitGeometry>
      </lod2ImplicitRepresentation>
      <bldg:class>1000</bldg:class>
      <bldg:function>RESIDENTIAL</bldg:function>
      <bldg:roofType>GABLED_ROOF</bldg:roofType>
      <bldg:storeysAboveGround>2</bldg:storeysAboveGround>
    </bldg:Building>
  </cityObjectMember>

  <!-- Instance 2 : rotation de 90° autour de Z + translation en (2400020, 6700000, 0),
       la même géométrie prototype est réutilisée par référence xlink. -->
  <cityObjectMember>
    <bldg:Building gml:id="bldg-instance-2">
      <gml:name>SFH avant 1948 — instance 2 (rotation 90° + translation 2400020, 6700000)</gml:name>
      <lod2ImplicitRepresentation>
        <core:ImplicitGeometry gml:id="implicit-geom-instance-2">
          <core:transformationMatrix>0 -1 0 2400020 1 0 0 6700000 0 0 1 0 0 0 0 1</core:transformationMatrix>
          <core:referencePoint>
            <gml:Point gml:id="refpoint-instance-2" srsName="http://www.opengis.net/def/crs/EPSG/0/2154">
              <gml:pos>0 0 0</gml:pos>
            </gml:Point>
          </core:referencePoint>
          <core:relativeGeometry xlink:href="#proto-solid-sfh"/>
        </core:ImplicitGeometry>
      </lod2ImplicitRepresentation>
      <bldg:class>1000</bldg:class>
      <bldg:function>RESIDENTIAL</bldg:function>
      <bldg:roofType>GABLED_ROOF</bldg:roofType>
      <bldg:storeysAboveGround>2</bldg:storeysAboveGround>
    </bldg:Building>
  </cityObjectMember>
</CityModel>
