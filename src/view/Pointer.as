package view 
{
    import flash.filters.GlowFilter;    
    
    import com.greensock.TweenLite;
    import com.greensock.plugins.GlowFilterPlugin;
    import com.greensock.plugins.TweenPlugin;

    import flash.display.Shape;    

    /**
     * @author Alastair Dant
     */
    public class Pointer extends Shape 
    {
        private var glow : GlowFilter;
        
        public function Pointer(distanceFromCenter : Number)
        {
            with(graphics)
            {
                lineStyle(1, 0xFFFFFF);
                moveTo(0, distanceFromCenter);
                lineTo(-20, distanceFromCenter + 20); 
                lineTo(+20, distanceFromCenter + 20); 
                lineTo(0, distanceFromCenter);
        		
//        		lineStyle(1, 0xFFFFFF, 0.2);
//        		lineTo(0, 0);
            }        	
            
	        glow = new GlowFilter();
	        //setGlow(1);
	        
	        this.pulse(0x00FF00);
        }

        public function pulse(colour : uint) : void
        {
        	glowOn(colour);
        }
        
        public function set glowAlpha(a : Number) : void
        {
        	glow.alpha = a;
        	
        	//this.filters = [glow];
        }
        
        public function get glowAlpha() : Number
        {
        	return glow.alpha;
        }
        
        public function set glowBlur(b : Number) : void
        {
        	glow.blurX = glow.blurY = b;
        	
        	//this.filters = [glow];
        }

		public function get glowBlur() : Number
		{
			return glow.blurX;
		}
        
        private function glowOn(colour : uint) : void
        {
	        glow.alpha = 0;
	        glow.blurX = glow.blurY = 1;
	        glow.color = colour;
	                
	        //TweenLite.to(this, 0.5, { glowAlpha:1, glowBlur:50, onComplete:glowOff });
        }
        
        private function glowOff() : void
        {
	        //TweenLite.to(this, 0.2, { glowAlpha:0, glowBlur:1 });
        }
    }
}
